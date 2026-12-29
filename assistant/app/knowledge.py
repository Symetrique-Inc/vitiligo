"""The knowledge base: every Markdown file in assistant/knowledge/, loaded once at startup.

It is placed in the system prompt behind a cache breakpoint, so after the first request
Anthropic reuses its processed copy instead of reading it again at full price. For that to
work the text must be byte-for-byte identical on every request: it is read once, in a fixed
file order, and never changed while the service runs. Restart the service after editing it.
"""

from functools import lru_cache
from pathlib import Path

from .config import DEFAULT_SITE_URL
from .content import SITE_URL

KNOWLEDGE_DIR = Path(__file__).resolve().parent.parent / "knowledge"


@lru_cache
def load_knowledge() -> str:
    files = sorted(KNOWLEDGE_DIR.glob("*.md"))
    if not files:
        return ""
    parts = []
    for path in files:
        text = path.read_text(encoding="utf-8").strip().replace(DEFAULT_SITE_URL, SITE_URL)
        parts.append(f'<document source="{path.name}">\n{text}\n</document>')
    return "\n\n".join(parts)


def knowledge_files() -> list[str]:
    return [p.name for p in sorted(KNOWLEDGE_DIR.glob("*.md"))]
