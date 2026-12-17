"""Site routes for the list_site_pages tool. `data/pages.json` is maintained by hand
(one entry per public page, matching app/sitemap.ts)."""

import json
from functools import lru_cache
from pathlib import Path
from typing import TypedDict

DATA_DIR = Path(__file__).parent / "data"
SITE_URL = "https://www.onevitiligo.com"


class Page(TypedDict):
    path: str
    title: str
    description: str


@lru_cache
def load_pages() -> list[Page]:
    return json.loads((DATA_DIR / "pages.json").read_text(encoding="utf-8"))


def list_pages() -> list[dict]:
    return [
        {"title": p["title"], "description": p["description"], "url": SITE_URL + (p["path"] if p["path"] != "/" else "")}
        for p in load_pages()
    ]
