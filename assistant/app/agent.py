"""The assistant loop: stream Claude's reply, run tools when Claude asks, repeat until done.

What each request to Claude contains, in the order the API reads it:
  1. tools                      ─┐
  2. instructions + knowledge   ─┴─ cached prefix (explicit breakpoint, knowledge_cache_ttl)
  3. language line                  (small, not cached, so switching language keeps the cache)
  4. the last few messages + the new question
                                    (top-level automatic cache: reused by the next tool round)
"""

import json
import logging
from collections.abc import AsyncIterator
from typing import Any

import anthropic
from anthropic import AsyncAnthropic

from .config import Settings
from .content import SITE_HOST, list_pages
from .knowledge import load_knowledge
from .prompts import ERROR_REPLY, REFUSAL_REPLY, build_system_text, language_instruction

log = logging.getLogger("assistant")

# Server-side fallback: if the model declines for policy reasons, the API retries the
# same request on its default fallback model inside the same call.
FALLBACK_BETA = "server-side-fallback-2026-07-01"

LIST_PAGES_TOOL: dict[str, Any] = {
    "name": "list_site_pages",
    "description": (
        f"List every public page on {SITE_HOST} with its title, description and URL. "
        "Call this when you need the exact link to a page, or the visitor asks where to find something on the site."
    ),
    "eager_input_streaming": True,
    "input_schema": {"type": "object", "properties": {}, "required": [], "additionalProperties": False},
}


def build_tools(settings: Settings) -> list[dict[str, Any]]:
    """The tool list is part of the cached prefix, so it must be the same on every request."""
    tools: list[dict[str, Any]] = [LIST_PAGES_TOOL]
    if settings.web_search_max_uses > 0:
        # Runs on Anthropic's servers: no code of ours executes for it.
        tools.append({"type": "web_search_20260318", "name": "web_search", "max_uses": settings.web_search_max_uses})
    return tools


def build_system(settings: Settings, language: str) -> list[dict[str, Any]]:
    return [
        {
            "type": "text",
            "text": build_system_text(load_knowledge()),
            "cache_control": {"type": "ephemeral", "ttl": settings.knowledge_cache_ttl},
        },
        {"type": "text", "text": language_instruction(language)},
    ]


def trim_history(messages: list[dict[str, str]], keep: int) -> list[dict[str, str]]:
    """Keep the new question plus the last `keep` earlier messages, starting on a user turn."""
    window = messages[-(keep + 1):]
    while window and window[0]["role"] != "user":
        window = window[1:]
    return window


def run_tool(name: str, args: Any) -> tuple[str, bool]:
    """Returns (result text, is_error). Inputs come from the model, so validate them."""
    if not isinstance(args, dict):
        return json.dumps({"error": "INVALID_JSON"}), True
    if name == "list_site_pages":
        return json.dumps({"pages": list_pages()}, ensure_ascii=False), False
    return json.dumps({"error": f"unknown tool {name}"}), True


def log_usage(usage: Any) -> None:
    """Token counts only, never message text. cache_read > 0 means the knowledge base was reused."""
    log.info(
        "usage: input=%s cache_read=%s cache_write=%s output=%s",
        getattr(usage, "input_tokens", None),
        getattr(usage, "cache_read_input_tokens", None),
        getattr(usage, "cache_creation_input_tokens", None),
        getattr(usage, "output_tokens", None),
    )


async def stream_reply(
    client: AsyncAnthropic, settings: Settings, history: list[dict[str, str]], language: str
) -> AsyncIterator[dict[str, Any]]:
    """Yields events for the browser: {"type": "text", "text": ...}, {"type": "error", ...}, {"type": "done"}."""
    messages: list[dict[str, Any]] = [
        {"role": m["role"], "content": m["content"]} for m in trim_history(history, settings.history_messages)
    ]
    system = build_system(settings, language)
    tools = build_tools(settings)
    json_retries = 0
    rounds = 0

    try:
        while rounds < settings.max_tool_rounds:
            rounds += 1
            try:
                async with client.beta.messages.stream(
                    model=settings.model,
                    max_tokens=settings.max_tokens,
                    system=system,
                    tools=tools,
                    messages=messages,
                    cache_control={"type": "ephemeral"},  # caches the conversation tail for the next tool round
                    output_config={"effort": settings.effort},
                    betas=[FALLBACK_BETA],
                    fallbacks="default",
                ) as stream:
                    async for event in stream:
                        if event.type == "text":
                            yield {"type": "text", "text": event.text}
                    response = await stream.get_final_message()
                json_retries = 0
            except ValueError:
                # Tool input the SDK could not parse at all; re-issue the turn (bounded).
                json_retries += 1
                if json_retries > 2:
                    raise
                rounds -= 1
                continue

            log_usage(response.usage)

            if response.stop_reason == "refusal":
                yield {"type": "text", "text": REFUSAL_REPLY}
                break
            if response.stop_reason == "pause_turn":
                # A long web search paused; send the turn back so the server continues it.
                messages.append({"role": "assistant", "content": response.content})
                continue

            tool_uses = [b for b in response.content if b.type == "tool_use"]
            if not tool_uses:
                break  # end_turn: the answer is complete (web searches already ran server-side)
            if response.stop_reason == "max_tokens":
                log.warning("tool input truncated at max_tokens")
                yield {"type": "error", "message": ERROR_REPLY}
                break

            results = []
            for block in tool_uses:
                text, is_error = run_tool(block.name, block.input)
                results.append({"type": "tool_result", "tool_use_id": block.id, "content": text, "is_error": is_error})
            messages.append({"role": "assistant", "content": response.content})
            messages.append({"role": "user", "content": results})  # all results in one message
        else:
            log.warning("stopped after %s tool rounds", settings.max_tool_rounds)
    except anthropic.RateLimitError:
        log.warning("rate limited by the Anthropic API")
        yield {"type": "error", "message": ERROR_REPLY}
    except anthropic.APIStatusError as exc:
        # Log Anthropic's own error message (e.g. "credit balance is too low"); it never contains chat text.
        detail = exc.body.get("error", {}).get("message") if isinstance(exc.body, dict) else None
        log.error("Anthropic API error %s (request id %s): %s", exc.status_code, exc.request_id, detail or exc.message)
        yield {"type": "error", "message": ERROR_REPLY}
    except anthropic.APIConnectionError:
        log.error("could not reach the Anthropic API")
        yield {"type": "error", "message": ERROR_REPLY}
    except Exception:  # never leak internals to the browser
        log.exception("assistant failed")
        yield {"type": "error", "message": ERROR_REPLY}

    yield {"type": "done"}
