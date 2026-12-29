"""HTTP API for the OneVitiligo assistant.

Only the Next.js server should call this service: every /chat request must carry the
shared secret in the X-Assistant-Key header. Chat text is never logged.

Each question goes through these steps, cheapest first, and stops at the first that answers:
1. small talk ("hi", "thanks") -> fixed reply, no model call;
2. answer cache (first question of a conversation) -> earlier answer, no model call;
3. daily limit on AI answers (DAILY_ANSWER_LIMIT), then no model calls until tomorrow;
4. error backoff: after a model error, no model calls for a while;
5. the model (Gemini by default), with the cached instructions + knowledge base.
"""

import hmac
import json
import logging
import time
from collections.abc import AsyncIterator
from contextlib import aclosing, asynccontextmanager
from typing import Annotated, Any, Literal

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field, field_validator

from . import gemini_agent
from .answer_cache import AnswerCache, small_talk_reply
from .config import Settings, get_settings
from .content import load_pages
from .daily_limit import DailyLimit
from .knowledge import knowledge_files, load_knowledge
from .prompts import ERROR_REPLY, LIMIT_REPLY, QUOTA_LATER_REPLY, QUOTA_SOON_REPLY

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")
log = logging.getLogger("assistant")


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=4000)


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=20)
    language: Literal["en", "hi", "mr", "bn", "ta", "te", "kn"] = "en"
    # Whether the answer may be kept for reuse: only for the website's ready-made questions, never
    # for something a visitor wrote.
    remember: bool = False

    @field_validator("messages")
    @classmethod
    def must_start_and_end_with_user(cls, messages: list[ChatMessage]) -> list[ChatMessage]:
        if messages[0].role != "user" or messages[-1].role != "user":
            raise ValueError("conversation must start and end with a user message")
        return messages


class Backoff:
    """After a model error, refuse model calls for a while: 15s, 30s, 60s ... up to 5 minutes.

    Protects the bill when the key, quota or provider is failing: retries from visitors are
    answered immediately without reaching the model. A success resets it.
    """

    def __init__(self) -> None:
        self.failures = 0
        self.until = 0.0

    def remaining(self) -> int:
        return max(0, int(self.until - time.monotonic() + 0.999))

    def failed(self, settings: Settings) -> None:
        self.failures += 1
        delay = min(settings.error_cooldown_seconds * 2 ** (self.failures - 1), settings.error_cooldown_max_seconds)
        self.until = time.monotonic() + delay
        log.warning("model error #%s; pausing model calls for %ss", self.failures, delay)

    def succeeded(self) -> None:
        self.failures = 0
        self.until = 0.0


class State:
    def __init__(self, gemini_state_file: str | None = None, daily_count_file: str | None = None) -> None:
        self.gemini: Any = None
        self.anthropic: Any = None
        self.gemini_state = gemini_agent.GeminiState(gemini_state_file)
        self.backoff = Backoff()
        self.answers: AnswerCache | None = None
        self.daily = DailyLimit(daily_count_file)


state = State(get_settings().gemini_state_file, get_settings().daily_count_file)


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield
    # Delete the explicit prompt cache on shutdown so it does not keep accruing storage.
    if state.gemini is not None:
        await state.gemini_state.delete_all(state.gemini)


app = FastAPI(title="OneVitiligo Assistant", docs_url=None, redoc_url=None, openapi_url=None, lifespan=lifespan)


def require_shared_secret(
    settings: Annotated[Settings, Depends(get_settings)],
    x_assistant_key: Annotated[str | None, Header()] = None,
) -> None:
    secret = settings.assistant_shared_secret
    if secret is None or not secret.get_secret_value():
        raise HTTPException(status_code=503, detail="assistant is not configured")
    if x_assistant_key is None or not hmac.compare_digest(x_assistant_key, secret.get_secret_value()):
        raise HTTPException(status_code=401, detail="unauthorized")


def get_gemini(settings: Settings) -> Any:
    if state.gemini is None:
        state.gemini = gemini_agent.make_client(settings)
    return state.gemini


def get_anthropic(settings: Settings) -> Any:
    if state.anthropic is None:
        from anthropic import AsyncAnthropic

        key = settings.anthropic_api_key.get_secret_value() if settings.anthropic_api_key else None
        state.anthropic = AsyncAnthropic(api_key=key) if key else AsyncAnthropic()
    return state.anthropic


def get_answers(settings: Settings) -> AnswerCache | None:
    if not settings.answer_cache_enabled:
        return None
    if state.answers is None:
        state.answers = AnswerCache.open(
            settings.answer_cache_file,
            settings.answer_cache_max_entries,
            settings.answer_cache_ttl_hours,
            load_knowledge() + settings.llm_provider,
        )
    return state.answers


async def embed(settings: Settings, text: str) -> list[float] | None:
    """Meaning vector for paraphrase matching (Gemini embeddings); None if unavailable."""
    if not settings.answer_cache_semantic or not settings.gemini_api_key:
        return None
    try:
        from google.genai import types

        result = await get_gemini(settings).aio.models.embed_content(
            model=settings.answer_cache_embedding_model,
            contents=text,
            config=types.EmbedContentConfig(task_type="SEMANTIC_SIMILARITY", output_dimensionality=768),
        )
        return list(result.embeddings[0].values)
    except Exception as exc:  # the cache is an optimisation: never fail the question over it
        log.warning("embedding failed (%s); matching exact wording only", type(exc).__name__)
        return None


def trim_history(messages: list[dict[str, str]], keep: int) -> list[dict[str, str]]:
    """The new question plus at most `keep` earlier messages, starting on a user message."""
    *earlier, question = messages
    recent = earlier[-keep:] if keep > 0 else []
    while recent and recent[0]["role"] != "user":
        recent = recent[1:]
    return [*recent, question]


def problem(settings: Settings) -> dict[str, Any]:
    """The error to show after a failed model call. "later" means hours, not seconds: the chat page
    then shows no "try again" button."""
    wait = state.gemini_state.quota_wait(settings) if settings.llm_provider == "gemini" else 0
    if wait > 30 * 60:
        return {"type": "error", "message": QUOTA_LATER_REPLY, "code": "later"}
    return {
        "type": "error",
        "message": QUOTA_SOON_REPLY if wait else ERROR_REPLY,
        "retry_after": state.backoff.remaining(),
    }


async def provider_stream(settings: Settings, history: list[dict[str, str]], language: str) -> AsyncIterator[dict[str, Any]]:
    """Model answer events; errors are reported to the backoff and as a friendly message."""
    if settings.llm_provider == "anthropic":
        from .agent import stream_reply as anthropic_reply

        async for event in anthropic_reply(get_anthropic(settings), settings, history, language):
            if event["type"] == "error":
                state.backoff.failed(settings)
            yield event
        return

    from google.genai import errors

    try:
        async for event in gemini_agent.stream_reply(get_gemini(settings), settings, state.gemini_state, history, language):
            if event["type"] == "error":
                state.backoff.failed(settings)
            yield event
    except errors.APIError as exc:
        log.error("Gemini API error %s (%s): %s", exc.code, exc.status, exc.message)
        state.backoff.failed(settings)
        yield problem(settings)
        yield {"type": "done", "cacheable": False}
    except Exception:  # never leak internals to the browser
        log.exception("assistant failed")
        state.backoff.failed(settings)
        yield problem(settings)
        yield {"type": "done", "cacheable": False}


async def answer(
    settings: Settings, messages: list[dict[str, str]], language: str, remember: bool = False
) -> AsyncIterator[dict[str, Any]]:
    question = messages[-1]["content"]

    # 1. Small talk.
    if settings.small_talk_replies:
        reply = small_talk_reply(question, language)
        if reply:
            log.info("answered small talk without a model call")
            yield {"type": "text", "text": reply}
            yield {"type": "done"}
            return

    # 2. Answer cache: only for the first question of a conversation.
    standalone = len(messages) == 1
    answers = get_answers(settings) if standalone else None
    embedding: list[float] | None = None
    over_limit = state.daily.reached(settings.daily_answer_limit)
    if answers is not None:
        entry = answers.find_exact(question, language)
        if entry is None and not over_limit:  # the embedding is a paid call too
            embedding = await embed(settings, question)
            if embedding is not None:
                entry, score = answers.find_similar(embedding, language, settings.answer_cache_similarity)
                if entry:
                    log.info("reused a cached answer (similarity %.3f)", score)
        elif entry:
            log.info("reused a cached answer (same wording)")
        if entry:
            answers.hit(entry)
            yield {"type": "text", "text": entry.answer}
            yield {"type": "done"}
            return

    # 3. Daily limit.
    if over_limit:
        yield {"type": "error", "message": LIMIT_REPLY, "code": "later"}
        yield {"type": "done"}
        return

    # 4. Backoff after recent model errors.
    wait = state.backoff.remaining()
    if wait:
        log.info("model paused after errors; %ss left", wait)
        yield problem(settings)
        yield {"type": "done"}
        return

    # 5. The model.
    state.daily.add(settings.daily_answer_limit)
    parts: list[str] = []
    failed = False
    cacheable = False
    # aclosing: when we stop reading at "done", the provider's open connection is closed too.
    async with aclosing(provider_stream(settings, trim_history(messages, settings.history_messages), language)) as events:
        async for event in events:
            if event["type"] == "text":
                parts.append(event["text"])
            elif event["type"] == "error":
                failed = True
                if event.get("code") != "later":
                    event = {**event, "retry_after": event.get("retry_after") or state.backoff.remaining()}
            elif event["type"] == "done":
                cacheable = bool(event.get("cacheable"))
                break
            yield event
    if not failed:
        state.backoff.succeeded()
        if remember and answers is not None and cacheable:
            answers.add(question, language, "".join(parts), embedding)
    yield {"type": "done"}


@app.get("/health")
def health(settings: Annotated[Settings, Depends(get_settings)]) -> dict:
    knowledge = load_knowledge()
    return {
        "status": "ok",
        "provider": settings.llm_provider,
        "model": settings.gemini_model if settings.llm_provider == "gemini" else settings.model,
        "knowledge_files": knowledge_files(),
        "knowledge_chars": len(knowledge),
        "knowledge_tokens_estimate": len(knowledge) // 4,  # rough; English text is ~4 characters per token
        "pages": len(load_pages()),
        "cached_answers": len(state.answers.entries) if state.answers else 0,
        "model_paused_seconds": state.backoff.remaining(),
        "answers_today": state.daily.today(),
        "daily_answer_limit": settings.daily_answer_limit,
    }


@app.post("/chat", dependencies=[Depends(require_shared_secret)])
async def chat(body: ChatRequest, settings: Annotated[Settings, Depends(get_settings)]) -> StreamingResponse:
    messages = [m.model_dump() for m in body.messages]

    async def sse() -> AsyncIterator[str]:
        async for event in answer(settings, messages, body.language, body.remember):
            event = {k: v for k, v in event.items() if k != "cacheable"}  # internal only
            yield f"data: {json.dumps(event, ensure_ascii=False)}\n\n"

    return StreamingResponse(
        sse(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )
