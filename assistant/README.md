# OneVitiligo Assistant (Python)

A chat assistant that answers vitiligo questions from the site's own content. Gemini by default
(`LLM_PROVIDER=gemini`); Claude is still available with `LLM_PROVIDER=anthropic`.

```
Browser → Next.js /api/assistant (cooldowns, rate limit) → this service /chat → Gemini
```

## What each question costs

Every question goes through these steps and stops at the first one that answers:

| Step | Model call? |
|---|---|
| 1. Small talk ("hi", "thanks", "how are you", "bye", in all 7 site languages) | **none**: fixed reply |
| 2. Same question asked before (first question of a conversation; wording ignored for case, punctuation and filler words) | **none**: stored answer |
| 3. Same meaning asked before (embedding similarity ≥ 0.95, `ANSWER_CACHE_SIMILARITY`) | one tiny embedding call |
| 4. The model was failing recently | **none**: "try again in N seconds" |
| 5. Otherwise | one Gemini call |

Stored answers live in `.cache/answers.json` (git-ignored) for 7 days, and are dropped when the
knowledge base changes. Follow-up questions ("and for children?") and answers that used web search
are never stored.

## How a Gemini request is built

| Part | Sent every time? |
|---|---|
| Instructions + site page list + knowledge base (`knowledge/*.md`), Google Search tool | **no**: stored once in a Gemini *explicit cache*; each question only references it |
| Last 2 exchanges + new question (`HISTORY_MESSAGES=4`) | yes |
| Visitor's language ("Reply in Hindi.") | yes, on the question, so one cache serves every language |

The cache is created on the first question, extended while questions keep coming, and expires
`GEMINI_CACHE_TTL_MINUTES` (60) after traffic stops, so a quiet site pays no storage. It is deleted
when the service shuts down. If a key cannot use explicit caching, the service falls back to sending
the prompt each time (Gemini's automatic caching still discounts repeats) and logs a warning.

The log line `gemini usage: prompt=... cached=...` shows it working: `cached` close to `prompt`
means the knowledge base came from the cache.

Gemini searches Google (one call, no extra round trip) only when the knowledge base does not cover a
question. Web answers end with their sources. Google's terms for Search grounding ask apps to show
these sources; review them before going live.

## Limits that protect the bill

- **Chat page:** 5 seconds between questions (countdown on the send button). After a failed answer,
  "Try again" waits 15s, then 30s, then 60s, or as long as the server says.
- **Next.js proxy (per visitor):** one question at a time, 5 s minimum gap
  (`ASSISTANT_MIN_GAP_SECONDS`), 20 questions per 10 minutes.
- **This service:** after a model error, no model calls for 15 s, doubling up to 5 minutes
  (`ERROR_COOLDOWN_SECONDS`, `ERROR_COOLDOWN_MAX_SECONDS`). Greetings and stored answers still work.
- The Gemini SDK retries a failed request at most once.

## Run locally (Windows PowerShell)

```powershell
cd assistant
uv sync                                   # creates .venv and installs packages
copy .env.example .env                    # then fill in the values
uv run uvicorn app.main:app --reload --port 8000
```

In the repo root `.env.local`, set the same secret for Next.js:

```
ASSISTANT_URL=http://127.0.0.1:8000
ASSISTANT_SHARED_SECRET=<same value as assistant/.env>
```

Then `npm run dev` and POST to `http://localhost:3000/api/assistant` with
`{"messages":[{"role":"user","content":"Is vitiligo contagious?"}],"language":"en"}`.
The reply streams back as Server-Sent Events: `{"type":"text","text":...}` chunks, then `{"type":"done"}`.

## Tests

```powershell
uv run pytest -q
```

The tests use a fake Gemini client, so they cost nothing.

## The knowledge base

Every `.md` file in `knowledge/` is loaded at startup, in file-name order, into the system prompt.

- Put the full website `.md` file in `knowledge/`, then delete `knowledge/00-starter-faqs.md` if it
  repeats the FAQs. The starter file is generated from `data/faqData.ts` and the page list:
  `node --experimental-strip-types assistant/scripts/build_starter_knowledge.mjs` (from the repo root).
- **Restart the service after any change.** Every edit means one new cache write on the next request.
- `/health` shows which files are loaded and a rough token count.
- `app/data/pages.json` (edited by hand) is the page list: in the cached prompt for Gemini, and the
  `list_site_pages` tool for Claude.
- Changing the knowledge base also clears the stored answers (`.cache/answers.json`).

## Files

| File | Purpose |
|---|---|
| `app/main.py` | FastAPI app: `/health`, `/chat` (requires the `X-Assistant-Key` header); the cheapest-first steps and error backoff |
| `app/gemini_agent.py` | Gemini: explicit prompt cache, streaming, Google Search sources, error handling |
| `app/answer_cache.py` | Small-talk replies and the stored-answer cache |
| `app/agent.py` | The Claude loop (when `LLM_PROVIDER=anthropic`) |
| `app/prompts.py` | System prompt and medical-safety rules |
| `app/knowledge.py` | Loads `knowledge/*.md` once, byte-identical on every request |
| `app/content.py` | Site page list |
| `app/config.py` | Settings from environment variables |

## Deploying (Render)

Hostinger's Business plan runs Node.js only, so the website stays on Hostinger and this service
runs on [Render](https://render.com), built from `assistant/Dockerfile`. `render.yaml` (repo root)
describes it: Docker, Singapore region, health check `/health`, redeploy on every push that
changes `assistant/`.

**First time (about 10 minutes):**

1. Push the repository to GitHub (with `render.yaml`, `assistant/Dockerfile`, `assistant/uv.lock`).
2. Render dashboard → **New → Blueprint** → connect the GitHub repo → pick the branch (`master`).
3. Render asks for **`GEMINI_API_KEY`**: paste your Gemini key. `ASSISTANT_SHARED_SECRET` is
   generated for you. Plan is `free`; choose **Starter** (paid) for a live site to avoid the
   30–50 s wake-up after 15 idle minutes. Create it and wait for the first deploy.
4. Check `https://<service>.onrender.com/health` shows `"status":"ok"`.
5. In Render → the service → **Environment**, copy the value of `ASSISTANT_SHARED_SECRET`.
6. hPanel → your Node.js app → **Environment variables**, add:
   - `ASSISTANT_URL` = `https://<service>.onrender.com` (no trailing slash)
   - `ASSISTANT_SHARED_SECRET` = the value from step 5
   then redeploy the site. Open `https://www.onevitiligo.com/ask` and ask a question.

**After that:** push to GitHub. Hostinger redeploys the site; Render redeploys the assistant
when `assistant/` changed. Stored answers and `.cache/gemini_state.json` start empty after each
deploy (harmless). Never put keys in `render.yaml` or the repo; change them in the dashboard.

**After switching to a paid Gemini key:** update `GEMINI_API_KEY` in Render and redeploy; the
fresh deploy has no saved free-tier refusals, so the 1-hour cache and search start working.
