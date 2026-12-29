"""Tests that run without calling any model API (a fake Gemini client stands in for it)."""

import asyncio
import json
import time
from pathlib import Path
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient
from google.genai import errors, types

from app import main, prompts
from app.answer_cache import question_key, small_talk_reply
from app.config import Settings, get_settings
from app.daily_limit import DailyLimit

SECRET = "test-secret"
HEADERS = {"X-Assistant-Key": SECRET}
USAGE = SimpleNamespace(prompt_token_count=17000, cached_content_token_count=16900, candidates_token_count=40, thoughts_token_count=10)


def chunk(text=None, finish=None, grounding=None, usage=None):
    parts = [types.Part(text=text)] if text else []
    candidate = SimpleNamespace(
        content=SimpleNamespace(parts=parts), finish_reason=finish, grounding_metadata=grounding
    )
    return SimpleNamespace(candidates=[candidate], usage_metadata=usage, prompt_feedback=None)


class FakeGemini:
    """Answers every question with two text chunks; records each request."""

    def __init__(self):
        self.calls = []
        self.caches_created = 0
        self.embeddings = {}
        self.reply = [chunk("Vitiligo is "), chunk("not contagious.", finish=types.FinishReason.STOP, usage=USAGE)]
        self.error = None
        self.errors = []  # raised one per call, before `error`
        self.aio = SimpleNamespace(
            models=SimpleNamespace(generate_content_stream=self._stream, embed_content=self._embed),
            caches=SimpleNamespace(create=self._create_cache, update=self._noop, delete=self._noop),
        )

    async def _stream(self, *, model, contents, config):
        self.calls.append({"model": model, "contents": contents, "config": config})
        if self.errors:
            raise self.errors.pop(0)
        if self.error:
            raise self.error
        replies = list(self.reply)

        async def gen():
            for c in replies:
                yield c

        return gen()

    async def _create_cache(self, *, model, config):
        self.caches_created += 1
        self.cache_config = config
        return SimpleNamespace(name=f"cachedContents/{self.caches_created}", usage_metadata=None)

    async def _embed(self, *, model, contents, config):
        return SimpleNamespace(embeddings=[SimpleNamespace(values=self.embeddings.get(contents, [0.0, 0.0, 1.0]))])

    async def _noop(self, **kwargs):
        return None


@pytest.fixture
def client(tmp_path):
    fake = FakeGemini()
    settings = Settings(
        _env_file=None,
        assistant_shared_secret=SECRET,
        GEMINI_API_KEY="test-key",
        answer_cache_file=str(tmp_path / "answers.json"),
        answer_cache_semantic=False,
    )
    main.state = main.State()
    main.state.gemini = fake
    main.app.dependency_overrides[get_settings] = lambda: settings
    with TestClient(main.app) as test_client:
        test_client.fake = fake
        test_client.settings = settings
        yield test_client
    main.app.dependency_overrides.clear()


def ask(client, *contents, language="en", remember=True):
    roles = ["user", "assistant"]
    messages = [{"role": roles[i % 2], "content": c} for i, c in enumerate(contents)]
    response = client.post("/chat", json={"messages": messages, "language": language, "remember": remember}, headers=HEADERS)
    assert response.status_code == 200
    events = [line[6:] for line in response.text.split("\n") if line.startswith("data: ")]
    import json

    events = [json.loads(e) for e in events]
    text = "".join(e["text"] for e in events if e["type"] == "text")
    return text, events


def test_health(client):
    body = client.get("/health").json()
    assert body["status"] == "ok" and body["pages"] == 23 and body["provider"] == "gemini"
    assert body["knowledge_files"] and body["knowledge_chars"] > 1000


def test_chat_requires_secret(client):
    payload = {"messages": [{"role": "user", "content": "hi"}]}
    assert client.post("/chat", json=payload).status_code == 401
    assert client.post("/chat", json=payload, headers={"X-Assistant-Key": "wrong"}).status_code == 401


def test_chat_fails_closed_without_configured_secret(client):
    main.app.dependency_overrides[get_settings] = lambda: Settings(_env_file=None)
    assert client.post("/chat", json={"messages": [{"role": "user", "content": "hi"}]}, headers=HEADERS).status_code == 503


def test_chat_validates_messages(client):
    bad = {"messages": [{"role": "assistant", "content": "hello"}]}
    assert client.post("/chat", json=bad, headers=HEADERS).status_code == 422


def test_small_talk_needs_no_model_call(client):
    text, _ = ask(client, "Hi!")
    assert "OneVitiligo assistant" in text
    text, _ = ask(client, "धन्यवाद", language="hi")
    assert "स्वागत" in text
    assert client.fake.calls == []


def test_small_talk_detection():
    assert small_talk_reply("Hello there", "en")
    assert small_talk_reply("thank you so much!!", "en")
    assert small_talk_reply("how are you?", "ta")
    assert small_talk_reply("hi, is vitiligo contagious?", "en") is None
    assert small_talk_reply("ok so what treatments exist", "en") is None


def test_question_key_keeps_meaning_words():
    assert question_key("What is vitiligo?") == question_key("vitiligo, what is it")
    assert question_key("Is vitiligo contagious?") != question_key("Is vitiligo not contagious?")
    assert question_key("Can vitiligo be cured in children?") != question_key("Can vitiligo be cured in adults?")


def test_model_request_uses_prompt_cache_and_short_history(client):
    turns = ["q1", "a1", "q2", "a2", "q3", "a3", "Is it contagious?"]
    text, events = ask(client, *turns, language="hi")
    assert text == "Vitiligo is not contagious." and events[-1] == {"type": "done"}

    call = client.fake.calls[0]
    config = call["config"]
    # Instructions + page list + knowledge base live in the cache, not in the request.
    assert config.cached_content == "cachedContents/1" and config.system_instruction is None
    assert "<knowledge_base>" in client.fake.cache_config.system_instruction
    assert "<site_pages>" in client.fake.cache_config.system_instruction
    # Only the last 2 exchanges + the new question are sent; the language rides on the question.
    sent = [(c.role, c.parts[0].text) for c in call["contents"]]
    assert [t for _, t in sent[:-1]] == ["q2", "a2", "q3", "a3"]
    assert sent[1][0] == "model" and sent[-1][1].startswith("(Reply in Hindi.)")

    ask(client, "Another question?")
    assert client.fake.caches_created == 1  # the cache is reused


def test_repeated_question_reuses_answer(client):
    first, _ = ask(client, "What is vitiligo?")
    second, _ = ask(client, "what is vitiligo")
    assert first == second and len(client.fake.calls) == 1
    # A follow-up in a conversation always goes to the model.
    ask(client, "What is vitiligo?", first, "And in children?")
    assert len(client.fake.calls) == 2


def test_answer_to_a_visitors_own_words_is_not_kept(client):
    ask(client, "My name is Asha, is my patch vitiligo?", remember=False)
    assert main.state.answers.entries == []
    ask(client, "What is vitiligo?")
    ask(client, "What is vitiligo?", remember=False)  # an answer that is already kept may be reused
    assert len(client.fake.calls) == 2


def test_similar_question_matches_by_meaning(client):
    client.settings.answer_cache_semantic = True
    client.fake.embeddings = {"Is vitiligo contagious?": [1.0, 0.0, 0.0], "Can I catch vitiligo from someone?": [0.99, 0.05, 0.0]}
    first, _ = ask(client, "Is vitiligo contagious?")
    second, _ = ask(client, "Can I catch vitiligo from someone?")
    assert first == second and len(client.fake.calls) == 1


def test_web_search_answers_are_not_reused(client):
    grounding = SimpleNamespace(grounding_chunks=[SimpleNamespace(web=SimpleNamespace(uri="https://who.int/x", title="WHO", domain="who.int"))], web_search_queries=["q"])
    client.fake.reply = [chunk("New research says...", finish=types.FinishReason.STOP, grounding=grounding, usage=USAGE)]
    text, _ = ask(client, "Any new vitiligo approvals this year?")
    assert "Sources (web search" in text and "https://who.int/x" in text
    ask(client, "Any new vitiligo approvals this year?")
    assert len(client.fake.calls) == 2


def test_model_error_pauses_further_model_calls(client):
    client.fake.error = errors.APIError(429, {"error": {"code": 429, "message": "quota, retry in 50s", "status": "RESOURCE_EXHAUSTED"}})
    _, events = ask(client, "Question one?")
    error = next(e for e in events if e["type"] == "error")
    assert error["retry_after"] == 15
    _, events = ask(client, "Question two?")
    assert next(e for e in events if e["type"] == "error")["retry_after"] > 0
    # Question one: with search, then without it, then each fallback model once. Question two: none.
    assert [c["model"] for c in client.fake.calls] == [
        "gemini-3.5-flash-lite", "gemini-3.5-flash-lite", "gemini-3.6-flash", "gemini-3.8-flash",
    ]
    # Greetings still work while the model is paused.
    text, _ = ask(client, "thanks")
    assert "welcome" in text


def test_usage_logged_without_chat_text(client, caplog):
    caplog.set_level("INFO", logger="assistant")
    ask(client, "Is vitiligo contagious?")
    usage = [r.getMessage() for r in caplog.records if "gemini usage" in r.getMessage()]
    assert usage and "cached=16900" in usage[0]
    assert not any("contagious" in r.getMessage() for r in caplog.records)


def api_error(code, status, message="x"):
    return errors.APIError(code, {"error": {"code": code, "message": message, "status": status}})


def test_search_quota_falls_back_to_no_search(client):
    client.settings.gemini_cache_mode = "implicit"
    client.fake.errors = [api_error(429, "RESOURCE_EXHAUSTED", "quota")]
    text, _ = ask(client, "Is vitiligo contagious?")
    assert text == "Vitiligo is not contagious."
    first, second = client.fake.calls
    assert first["config"].tools and second["config"].tools is None
    assert "Google Search" not in second["config"].system_instruction
    # Search stays off for later questions, so they do not hit the quota error again.
    ask(client, "Another question?")
    assert client.fake.calls[2]["config"].tools is None


def test_overloaded_model_falls_back(client):
    client.fake.errors = [api_error(503, "UNAVAILABLE", "high demand")]
    text, _ = ask(client, "Is vitiligo contagious?")
    assert text == "Vitiligo is not contagious."
    assert [c["model"] for c in client.fake.calls] == ["gemini-3.5-flash-lite", "gemini-3.6-flash"]


def test_retired_model_falls_back(client):
    # The first 404 is treated as a rejected prompt cache (rebuilt, same model); a retired
    # model returns 404 again, and only then does the next model take over.
    gone = api_error(404, "NOT_FOUND", "models/gemini-3.5-flash-lite is not found")
    client.fake.errors = [gone, gone]
    text, _ = ask(client, "Is vitiligo contagious?")
    assert text == "Vitiligo is not contagious."
    assert [c["model"] for c in client.fake.calls] == [
        "gemini-3.5-flash-lite", "gemini-3.5-flash-lite", "gemini-3.6-flash",
    ]


def test_silent_model_times_out_and_falls_back(client):
    """A model that never answers is abandoned after the first-reply limit; the next model answers."""
    client.settings.gemini_first_token_timeout = 0.2
    fake = client.fake
    original = fake._stream

    async def stream(*, model, contents, config):
        if model == "gemini-3.5-flash-lite":
            fake.calls.append({"model": model, "contents": contents, "config": config})

            async def hang():
                await asyncio.sleep(30)
                yield chunk("never")

            return hang()
        return await original(model=model, contents=contents, config=config)

    fake.aio.models.generate_content_stream = stream
    started = time.monotonic()
    text, _ = ask(client, "Is vitiligo contagious?")
    assert text == "Vitiligo is not contagious."
    assert [c["model"] for c in fake.calls] == ["gemini-3.5-flash-lite", "gemini-3.6-flash"]
    assert time.monotonic() - started < 5


def test_stall_mid_answer_ends_the_answer(client):
    """If the answer stops arriving half-way, it is ended with a note instead of hanging, and not stored."""
    client.settings.gemini_idle_timeout = 0.2

    async def stream(*, model, contents, config):
        client.fake.calls.append({"model": model})

        async def stall():
            yield chunk("Vitiligo is ")
            await asyncio.sleep(30)

        return stall()

    client.fake.aio.models.generate_content_stream = stream
    started = time.monotonic()
    text, _ = ask(client, "Is vitiligo contagious?")
    assert text.startswith("Vitiligo is ") and "cut short" in text
    assert time.monotonic() - started < 5
    ask(client, "Is vitiligo contagious?")
    assert len(client.fake.calls) == 2  # the cut-short answer was not reused


def test_whole_answer_has_a_deadline(client):
    """Every model silent: the visitor gets an error well within the total limit."""
    client.settings.gemini_first_token_timeout = 0.2
    client.settings.gemini_total_timeout = 1

    async def stream(*, model, contents, config):
        client.fake.calls.append({"model": model})

        async def hang():
            await asyncio.sleep(30)
            yield chunk("never")

        return hang()

    client.fake.aio.models.generate_content_stream = stream
    started = time.monotonic()
    _, events = ask(client, "Is vitiligo contagious?")
    assert any(e["type"] == "error" for e in events)
    assert time.monotonic() - started < 5


def test_thinking_level_refused_is_raised_and_remembered(client):
    """A model that rejects 'minimal' thinking is retried with 'low', and that is remembered."""
    client.fake.errors = [api_error(400, "INVALID_ARGUMENT", "Thinking level MINIMAL is not supported for this model.")]
    text, _ = ask(client, "Is vitiligo contagious?")
    assert text == "Vitiligo is not contagious."
    levels = [c["config"].thinking_config.thinking_level for c in client.fake.calls]
    assert [str(l).split(".")[-1].lower() for l in levels] == ["minimal", "low"]
    assert main.state.gemini_state.thinking_override == {"gemini-3.5-flash-lite": "low"}


def test_refusals_survive_a_restart(tmp_path):
    """Refused search/cache are saved, so a restarted service does not ask again."""
    from app.gemini_agent import GeminiState

    path = tmp_path / "state.json"
    first = GeminiState(path)
    first.disable_search()
    first.raise_thinking("gemini-3.8-flash", "minimal")
    second = GeminiState(path)
    assert second.search_off_until == first.search_off_until > time.time()
    assert second.thinking_override == {"gemini-3.8-flash": "low"}


def test_model_out_of_quota_is_skipped(client):
    """A model whose daily quota is used up is skipped now and on later questions."""
    client.settings.gemini_web_search = False  # with search on, a first 429 means "search refused"
    client.fake.errors = [api_error(429, "RESOURCE_EXHAUSTED", "Quota exceeded. Please retry in 14h1m53.98s.")]
    text, _ = ask(client, "Is vitiligo contagious?")
    assert text == "Vitiligo is not contagious."
    assert [c["model"] for c in client.fake.calls] == ["gemini-3.5-flash-lite", "gemini-3.6-flash"]
    off = main.state.gemini_state.model_off_until["gemini-3.5-flash-lite"] - time.time()
    assert 13.9 * 3600 < off < 14.1 * 3600
    ask(client, "Can children get vitiligo?")
    assert client.fake.calls[-1]["model"] == "gemini-3.6-flash"


def test_daily_limit_stops_model_calls_but_not_free_replies(client):
    client.settings.daily_answer_limit = 2
    ask(client, "What is vitiligo?")
    ask(client, "Is vitiligo contagious?")
    assert len(client.fake.calls) == 2

    text, events = ask(client, "Which creams are used?")
    assert text == "" and events[0]["type"] == "error" and "tomorrow" in events[0]["message"]
    assert len(client.fake.calls) == 2

    assert "OneVitiligo" in ask(client, "hello")[0]  # small talk is free
    assert "not contagious" in ask(client, "What is vitiligo?")[0]  # reused answer is free
    assert len(client.fake.calls) == 2
    assert client.get("/health").json()["answers_today"] == 2


def test_daily_limit_makes_no_paid_embedding_call(client):
    client.settings.daily_answer_limit = 0
    client.settings.answer_cache_semantic = True

    async def fail(**kwargs):
        raise AssertionError("embedding called over the limit")

    client.fake.aio.models.embed_content = fail
    assert ask(client, "What is vitiligo?")[1][0]["type"] == "error"
    assert client.fake.calls == []


def test_daily_count_survives_a_restart_and_resets_the_next_day(tmp_path):
    file = tmp_path / "daily.json"
    first = DailyLimit(file)
    first.add(10)
    first.add(10)
    again = DailyLimit(file)
    assert again.today() == 2 and again.reached(2) and not again.reached(3)
    again.day = "2020-01-01"
    assert again.today() == 0 and not again.reached(1)


def test_error_messages_say_when_to_try_again(client):
    def message(text, error):
        main.state.backoff.succeeded()
        client.fake.errors = [error] * 3
        return next(e for e in ask(client, text)[1] if e["type"] == "error")

    first = message("one question", api_error(500, "INTERNAL"))
    assert "minute or two" in first["message"] and first["retry_after"] > 0 and "code" not in first

    client.settings.gemini_web_search = False
    soon = message("two questions", api_error(429, "RESOURCE_EXHAUSTED", "Quota exceeded. Please retry in 40s"))
    assert "Too many people" in soon["message"] and "minute or two" in soon["message"]

    main.state.gemini_state.model_off_until.clear()
    later = message("three questions", api_error(429, "RESOURCE_EXHAUSTED", "Quota exceeded. Please retry in 7h12m"))
    assert "few hours" in later["message"] and later["code"] == "later" and "retry_after" not in later
    # While model calls are paused, the message stays the same.
    paused = next(e for e in ask(client, "four questions")[1] if e["type"] == "error")
    assert paused["message"] == later["message"]


def test_every_error_message_has_a_translation():
    table = json.loads((Path(__file__).parents[2] / "data" / "en_translations.json").read_text(encoding="utf-8"))
    for text in (prompts.ERROR_REPLY, prompts.QUOTA_SOON_REPLY, prompts.QUOTA_LATER_REPLY, prompts.LIMIT_REPLY):
        assert table[text]["hi"]
