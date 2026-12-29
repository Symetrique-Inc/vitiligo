"""Service settings, read from environment variables or assistant/.env."""

from functools import lru_cache
from typing import Literal

from pydantic import AliasChoices, Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


# The knowledge files are written with this address; SITE_URL replaces it.
DEFAULT_SITE_URL = "https://www.onevitiligo.com"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # Shared secret the Next.js proxy sends in the X-Assistant-Key header.
    # If unset, /chat refuses every request (fails closed).
    assistant_shared_secret: SecretStr | None = None

    # Public address of the website, used in links and answers (SITE_URL).
    site_url: str = DEFAULT_SITE_URL

    # Which model provider answers questions.
    llm_provider: Literal["gemini", "anthropic"] = "gemini"

    # How many earlier messages to send with the new question. Keep it even, so the
    # window covers whole question/answer pairs (4 = the last 2 exchanges).
    history_messages: int = 4

    # ---------------- Gemini (Google) ----------------
    # Read from GEMINI_API_KEY (standard name) or GEMINI_KEY.
    gemini_api_key: SecretStr | None = Field(
        default=None, validation_alias=AliasChoices("GEMINI_API_KEY", "GEMINI_KEY")
    )
    gemini_model: str = "gemini-3.5-flash-lite"
    # Tried in order when the main model is overloaded (503), failing (5xx), retired (404) or
    # too slow. 3.6 Flash comes first: on the free tier 3.8 Flash often doesn't answer in time.
    # Comma-separated; empty = no fallback.
    gemini_fallback_models: str = "gemini-3.6-flash,gemini-3.8-flash"
    # Time limits, so a stalled Google request never leaves a visitor waiting forever:
    # - first reply from a model (else the next fallback model is tried),
    # - silence between two pieces of a streaming answer,
    # - the whole answer, all attempts included.
    gemini_first_token_timeout: float = 20
    gemini_idle_timeout: float = 20
    gemini_total_timeout: float = 45
    # Where the service remembers what Google refused (cache, search), so a restart does not
    # pay for the same refused calls again.
    gemini_state_file: str = ".cache/gemini_state.json"
    # Thinking costs output tokens; chat answers from the knowledge base need little of it.
    gemini_thinking_level: Literal["minimal", "low", "medium", "high"] = "minimal"
    gemini_max_output_tokens: int = 2048
    # "explicit": the instructions + knowledge base are stored once in a Gemini cache and
    #   each question only references it (cheapest per question; storage is billed per
    #   hour while the cache exists, and it expires after `gemini_cache_ttl_minutes`
    #   without questions).
    # "implicit": send them each time and rely on Gemini's automatic prefix caching
    #   (no storage fee, discount not guaranteed).
    gemini_cache_mode: Literal["explicit", "implicit"] = "explicit"
    gemini_cache_ttl_minutes: int = 60
    # Google Search grounding for questions the knowledge base does not cover.
    gemini_web_search: bool = True

    # ---------------- Anthropic (Claude) ----------------
    # Optional: if unset, the Anthropic SDK falls back to ANTHROPIC_API_KEY in the
    # process environment or an `ant auth login` profile.
    anthropic_api_key: SecretStr | None = None
    model: str = "claude-opus-5-5"
    # Chat answers rarely need deep reasoning; raise to "high" if answers feel thin.
    effort: Literal["low", "medium", "high", "xhigh", "max"] = "medium"
    max_tokens: int = 64000
    # Upper bound on model calls per visitor question (tool rounds).
    max_tool_rounds: int = 5
    # Lifetime of the cached instructions + knowledge base on Claude.
    knowledge_cache_ttl: Literal["5m", "1h"] = "1h"
    # Web search: maximum searches per model call. 0 turns web search off.
    web_search_max_uses: int = 3

    # ---------------- Daily limit (the ceiling on the bill) ----------------
    # Most AI answers per day (UTC), all visitors together. Small talk and reused answers are free
    # and do not count. 0 stops all AI answers.
    daily_answer_limit: int = 300
    daily_count_file: str = ".cache/daily.json"

    # ---------------- Saving model calls ----------------
    # Greetings, thanks and goodbyes get a fixed reply without calling the model.
    small_talk_replies: bool = True
    # Reuse answers to questions asked before (first question of a conversation only).
    answer_cache_enabled: bool = True
    answer_cache_max_entries: int = 500
    answer_cache_ttl_hours: int = 168  # 7 days
    # Paraphrase matching with Gemini embeddings (one small, cheap embedding call per
    # new question). Off: only near-identical wording matches.
    answer_cache_semantic: bool = True
    answer_cache_embedding_model: str = "gemini-embedding-001"
    # Cosine similarity needed to reuse an answer for differently worded questions.
    # Kept high on purpose: a wrong match would give a medical answer to a different question.
    answer_cache_similarity: float = 0.95
    answer_cache_file: str = ".cache/answers.json"

    # After a model error, stop calling the model for a while (doubles each time, up to the max).
    error_cooldown_seconds: int = 15
    error_cooldown_max_seconds: int = 300


@lru_cache
def get_settings() -> Settings:
    return Settings()
