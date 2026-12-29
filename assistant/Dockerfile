# OneVitiligo assistant: FastAPI service, built with uv from uv.lock.
FROM python:3.11-slim

COPY --from=ghcr.io/astral-sh/uv:0.9 /uv /bin/uv

ENV PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PYTHON_DOWNLOADS=never

WORKDIR /srv

# Dependencies first, so code changes don't reinstall them.
COPY pyproject.toml uv.lock .python-version ./
RUN uv sync --frozen --no-dev --no-install-project

COPY app ./app
COPY knowledge ./knowledge

# Run as a normal user; .cache holds stored answers and Gemini state (reset on each deploy).
RUN useradd --create-home --uid 1000 assistant && mkdir -p .cache state && chown -R assistant .cache state
USER assistant

ENV PATH="/srv/.venv/bin:$PATH"
# PORT comes from .env (ASSISTANT_PORT) on the VPS; 8000 is only a fallback.
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --proxy-headers"]
