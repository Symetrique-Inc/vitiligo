"""Gemini (Google) provider.

Cost model:
- The instructions, the site page list and the knowledge base form one large, fixed prefix.
  In "explicit" cache mode it is stored once in a Gemini cache, and each question sends only
  the recent conversation plus a reference to that cache. The cache lives while questions keep
  arriving and expires `gemini_cache_ttl_minutes` after the last extension, so a quiet site pays
  no storage.
- One model call per question: there are no custom tools. Google Search grounding runs inside
  that same call when the knowledge base does not cover a question.

Chat text is never logged; only token counts and error codes are.
"""

import asyncio
import json
import logging
import re
import time
from pathlib import Path
from collections.abc import AsyncIterator
from typing import Any

from google import genai
from google.genai import errors, types

from .config import Settings
from .content import list_pages
from .knowledge import load_knowledge
from .prompts import ERROR_REPLY, LANGUAGE_NAMES, REFUSAL_REPLY, build_gemini_system_text

log = logging.getLogger("assistant")

BLOCKED_FINISH = {
    types.FinishReason.SAFETY,
    types.FinishReason.PROHIBITED_CONTENT,
    types.FinishReason.BLOCKLIST,
    types.FinishReason.SPII,
    types.FinishReason.RECITATION,
    types.FinishReason.MODEL_ARMOR,
}


def make_client(settings: Settings) -> genai.Client:
    if not settings.gemini_api_key or not settings.gemini_api_key.get_secret_value():
        raise RuntimeError("GEMINI_API_KEY (or GEMINI_KEY) is not set")
    return genai.Client(
        api_key=settings.gemini_api_key.get_secret_value(),
        http_options=types.HttpOptions(
            api_version="v1beta",  # explicit caching is served on v1beta
            # No automatic SDK retries: stream_reply decides what to retry (other model,
            # no search, rebuilt cache), so one question never turns into many paid calls.
            retry_options=types.HttpRetryOptions(attempts=1),
        ),
    )


def system_text(settings: Settings, search: bool) -> str:
    return build_gemini_system_text(load_knowledge(), list_pages(), search)


def search_tools(search: bool) -> list[types.Tool] | None:
    return [types.Tool(google_search=types.GoogleSearch())] if search else None


class GeminiState:
    """What the key can do right now, learned from Google's answers, plus the explicit caches.

    - Explicit caches, one per (model, search on/off): created on first use, extended while
      questions keep coming, left to expire when the site is quiet. If the key cannot create
      them (free tier: storage limit 0), implicit caching is used for 24 hours before trying again.
    - Google Search: if Google refuses it for quota (free tier), questions are answered from the
      knowledge base without search for an hour.
    """

    def __init__(self, state_file: str | Path | None = None) -> None:
        self.caches: dict[tuple[str, bool], tuple[str, float]] = {}
        # Wall-clock times (time.time()), so they survive a restart via the state file.
        self.cache_off_until = 0.0
        self.search_off_until = 0.0
        # Models that refused the configured thinking level -> the level they accept.
        self.thinking_override: dict[str, str] = {}
        # Models whose quota is used up (free tier: a few requests per day) -> when to try again.
        self.model_off_until: dict[str, float] = {}
        self._lock = asyncio.Lock()
        self._file = Path(state_file) if state_file else None
        self._load()

    def _load(self) -> None:
        if not self._file or not self._file.exists():
            return
        try:
            data = json.loads(self._file.read_text(encoding="utf-8"))
            self.cache_off_until = float(data.get("cache_off_until", 0))
            self.search_off_until = float(data.get("search_off_until", 0))
            self.thinking_override = {str(k): str(v) for k, v in data.get("thinking_override", {}).items()}
            self.model_off_until = {str(k): float(v) for k, v in data.get("model_off_until", {}).items()}
        except (OSError, ValueError, AttributeError):
            log.warning("could not read %s; starting fresh", self._file)

    def _save(self) -> None:
        if not self._file:
            return
        try:
            self._file.parent.mkdir(parents=True, exist_ok=True)
            tmp = self._file.with_suffix(".tmp")
            tmp.write_text(json.dumps({
                "cache_off_until": self.cache_off_until,
                "search_off_until": self.search_off_until,
                "thinking_override": self.thinking_override,
                "model_off_until": self.model_off_until,
            }), encoding="utf-8")
            tmp.replace(self._file)
        except OSError:
            log.warning("could not save %s", self._file)

    def search_allowed(self, settings: Settings) -> bool:
        return settings.gemini_web_search and time.time() >= self.search_off_until

    def disable_search(self, seconds: int = 3600) -> None:
        self.search_off_until = time.time() + seconds
        self._save()

    def model_available(self, model: str) -> bool:
        return time.time() >= self.model_off_until.get(model, 0)

    def model_out_of_quota(self, model: str, message: str) -> float:
        """Remember that a model's quota is used up, until Google's 'retry in …' time (else 1 hour)."""
        seconds = 3600.0
        match = re.search(r"retry in ((?:\d+h)?(?:\d+m)?(?:[\d.]+s)?)", message or "")
        if match and match.group(1):
            parts = re.findall(r"([\d.]+)([hms])", match.group(1))
            seconds = max(60.0, sum(float(n) * {"h": 3600, "m": 60, "s": 1}[u] for n, u in parts))
        self.model_off_until[model] = time.time() + seconds
        self._save()
        return seconds

    def quota_wait(self, settings: Settings) -> float:
        """Seconds until a model has quota again; 0 if one has quota now."""
        models = [settings.gemini_model, *(m.strip() for m in settings.gemini_fallback_models.split(",") if m.strip())]
        return max(0.0, min(self.model_off_until.get(m, 0) for m in models) - time.time())

    def thinking_level(self, settings: Settings, model: str) -> str:
        return self.thinking_override.get(model, settings.gemini_thinking_level)

    def raise_thinking(self, model: str, current: str) -> str | None:
        """A model refused this thinking level: remember the next one up for it."""
        order = ["minimal", "low", "medium", "high"]
        if current not in order or current == order[-1]:
            return None
        self.thinking_override[model] = order[order.index(current) + 1]
        self._save()
        return self.thinking_override[model]

    def invalidate(self, model: str, search: bool) -> None:
        self.caches.pop((model, search), None)

    async def cache_for(self, client: genai.Client, settings: Settings, model: str, search: bool) -> str | None:
        if settings.gemini_cache_mode != "explicit" or time.time() < self.cache_off_until:
            return None
        ttl = max(5, settings.gemini_cache_ttl_minutes) * 60
        async with self._lock:
            now = time.monotonic()
            name, expires_at = self.caches.get((model, search), (None, 0.0))
            try:
                if name and now < expires_at - 60:
                    # Extend only when less than half the lifetime is left: one cheap call
                    # every half hour at most, instead of one per question.
                    if expires_at - now < ttl / 2:
                        await client.aio.caches.update(name=name, config=types.UpdateCachedContentConfig(ttl=f"{ttl}s"))
                        self.caches[(model, search)] = (name, now + ttl)
                    return name
                cache = await client.aio.caches.create(
                    model=model,
                    config=types.CreateCachedContentConfig(
                        display_name="onevitiligo-assistant-knowledge",
                        system_instruction=system_text(settings, search),
                        tools=search_tools(search),
                        ttl=f"{ttl}s",
                    ),
                )
                tokens = getattr(cache.usage_metadata, "total_token_count", None)
                log.info("created Gemini prompt cache for %s (%s tokens, ttl %ss)", model, tokens, ttl)
                self.caches[(model, search)] = (cache.name, now + ttl)
                return cache.name
            except errors.APIError as exc:
                hours = 24 if exc.code == 429 else 1  # 429 here = the plan allows no cache storage
                log.warning(
                    "explicit Gemini cache unavailable (%s: %s); using implicit caching for %sh",
                    exc.code, (exc.message or "")[:160], hours,
                )
                self.invalidate(model, search)
                self.cache_off_until = time.time() + hours * 3600
                self._save()
                return None

    async def delete_all(self, client: genai.Client) -> None:
        for name, _ in list(self.caches.values()):
            try:
                await client.aio.caches.delete(name=name)
            except errors.APIError:
                pass
        self.caches.clear()


def build_contents(history: list[dict[str, str]], language: str) -> list[types.Content]:
    contents = [
        types.Content(role="model" if m["role"] == "assistant" else "user", parts=[types.Part(text=m["content"])])
        for m in history
    ]
    # The language goes with the question, not in the cached prompt, so one cache serves
    # every language.
    if language != "en":
        name = LANGUAGE_NAMES.get(language, "English")
        last = contents[-1]
        last.parts = [types.Part(text=f"(Reply in {name}.)\n\n{last.parts[0].text}")]
    return contents


def log_usage(usage: Any) -> None:
    if usage is None:
        return
    log.info(
        "gemini usage: prompt=%s cached=%s output=%s thinking=%s",
        getattr(usage, "prompt_token_count", None),
        getattr(usage, "cached_content_token_count", None),
        getattr(usage, "candidates_token_count", None),
        getattr(usage, "thoughts_token_count", None),
    )


def _sources(grounding: Any) -> list[tuple[str, str]]:
    seen: dict[str, str] = {}
    for chunk in getattr(grounding, "grounding_chunks", None) or []:
        web = getattr(chunk, "web", None)
        if web and web.uri and web.uri not in seen:
            seen[web.uri] = web.title or web.domain or "Source"
    return list(seen.items())[:5]


async def _close(stream: Any) -> None:
    """Close an abandoned stream so its connection to Google is released."""
    if stream is not None:
        try:
            await asyncio.wait_for(stream.aclose(), timeout=2)
        except Exception:
            pass


async def stream_reply(
    client: genai.Client,
    settings: Settings,
    gemini: GeminiState,
    history: list[dict[str, str]],
    language: str,
) -> AsyncIterator[dict[str, Any]]:
    """Yields {"type": "text"}, {"type": "error"} and finally {"type": "done", "cacheable": bool}.

    `cacheable` is True only for a complete answer from the knowledge base (no web search),
    which main.py may store for reuse. Before any text has streamed, a failed call is retried
    at most a few times, each time with something changed: a rebuilt cache, no Google Search
    (quota), or the fallback model (overloaded).
    """
    contents = build_contents(history, language)
    configured = [settings.gemini_model] + [
        m.strip() for m in settings.gemini_fallback_models.split(",") if m.strip() and m.strip() != settings.gemini_model
    ]
    # Skip models whose quota is used up; if all are, try the first one anyway.
    models = [m for m in configured if gemini.model_available(m)] or configured[:1]
    model = models.pop(0)
    search = gemini.search_allowed(settings)
    cache_retried = False
    deadline = time.monotonic() + settings.gemini_total_timeout

    def next_model(reason: str) -> bool:
        nonlocal model
        if not models or time.monotonic() > deadline - 3:
            return False
        log.warning("%s %s; trying %s", model, reason, models[0])
        model = models.pop(0)
        return True

    while True:
        level = gemini.thinking_level(settings, model)
        thinking = types.ThinkingConfig(thinking_level=level)
        cache_name = await gemini.cache_for(client, settings, model, search)
        if cache_name:
            config = types.GenerateContentConfig(
                cached_content=cache_name,
                max_output_tokens=settings.gemini_max_output_tokens,
                thinking_config=thinking,
            )
        else:
            config = types.GenerateContentConfig(
                system_instruction=system_text(settings, search),
                tools=search_tools(search),
                max_output_tokens=settings.gemini_max_output_tokens,
                thinking_config=thinking,
            )

        answer: list[str] = []
        usage = grounding = finish = block = None
        stream = None
        try:
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                raise TimeoutError
            stream = await asyncio.wait_for(
                client.aio.models.generate_content_stream(model=model, contents=contents, config=config),
                timeout=min(settings.gemini_first_token_timeout, remaining),
            )
            got_chunk = False
            while True:
                # Wait at most the first-token / idle limit for each piece, and never past the deadline.
                limit = settings.gemini_idle_timeout if got_chunk else settings.gemini_first_token_timeout
                remaining = deadline - time.monotonic()
                if remaining <= 0:
                    raise TimeoutError
                try:
                    chunk = await asyncio.wait_for(anext(stream), timeout=min(limit, remaining))
                except StopAsyncIteration:
                    break
                got_chunk = True
                if chunk.usage_metadata:
                    usage = chunk.usage_metadata
                if chunk.prompt_feedback and chunk.prompt_feedback.block_reason:
                    block = chunk.prompt_feedback.block_reason
                for candidate in chunk.candidates or []:
                    if candidate.grounding_metadata:
                        grounding = candidate.grounding_metadata
                    if candidate.finish_reason:
                        finish = candidate.finish_reason
                    for part in (candidate.content.parts if candidate.content else None) or []:
                        if part.text and not part.thought:
                            answer.append(part.text)
                            yield {"type": "text", "text": part.text}
        except (TimeoutError, asyncio.TimeoutError):
            await _close(stream)
            if answer:
                log.warning("%s stopped mid-answer (timeout); ending the answer here", model)
                yield {"type": "text", "text": "\n\n(The answer was cut short. Please ask again for the rest.)"}
                yield {"type": "done", "cacheable": False}
                return
            if next_model("did not answer in time"):
                continue
            raise
        except errors.APIError as exc:
            await _close(stream)
            if answer:
                raise  # part of the answer is already on screen: do not start over
            if exc.code == 400 and "thinking level" in (exc.message or "").lower():
                higher = gemini.raise_thinking(model, level)
                if higher:
                    log.warning("%s does not accept thinking level %s; using %s", model, level, higher)
                    continue
            if cache_name and not cache_retried and exc.code in (400, 403, 404):
                log.warning("Gemini rejected the prompt cache (%s); rebuilding it", exc.code)
                gemini.invalidate(model, search)
                cache_retried = True
                continue
            if exc.code == 429 and search:
                log.warning("Google Search refused (quota); answering without search for 1 hour")
                gemini.disable_search()
                search = False
                continue
            if exc.code == 429:
                seconds = gemini.model_out_of_quota(model, exc.message or "")
                if next_model(f"is out of quota for {seconds / 3600:.1f}h"):
                    continue
            if exc.code in (500, 502, 503, 504) and next_model(f"unavailable ({exc.code})"):
                continue
            # 404 = Google no longer serves this model name (retired or renamed).
            if exc.code == 404 and next_model("not found (retired or renamed?)"):
                continue
            raise
        break

    log_usage(usage)
    if block or finish in BLOCKED_FINISH:
        log.warning("Gemini declined the request (block=%s, finish=%s)", block, finish)
        if not answer:
            yield {"type": "text", "text": REFUSAL_REPLY}
        yield {"type": "done", "cacheable": False}
        return
    if not answer:
        log.warning("Gemini returned no text (finish=%s)", finish)
        yield {"type": "error", "message": ERROR_REPLY}
        yield {"type": "done", "cacheable": False}
        return

    sources = _sources(grounding)
    if sources:
        links = "\n".join(f"- [{title}]({uri})" for uri, title in sources)
        yield {"type": "text", "text": f"\n\nSources (web search, not OneVitiligo content):\n{links}"}
    if finish == types.FinishReason.MAX_TOKENS:
        log.warning("Gemini answer cut off at max_output_tokens")

    searched = bool(sources or getattr(grounding, "web_search_queries", None))
    complete = finish in (None, types.FinishReason.STOP)
    yield {"type": "done", "cacheable": complete and not searched}
