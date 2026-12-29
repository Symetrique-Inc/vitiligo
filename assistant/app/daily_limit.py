"""Hard limit on AI answers per day (UTC), across all visitors: the ceiling on the daily bill.

Small talk and reused answers are free and do not count. The count is kept in a small file, so
restarting the service does not reset it.
"""

import json
import logging
from datetime import UTC, datetime
from pathlib import Path

log = logging.getLogger("assistant")


class DailyLimit:
    def __init__(self, file: str | Path | None = None) -> None:
        self._file = Path(file) if file else None
        self.day = ""
        self.count = 0
        if self._file and self._file.exists():
            try:
                data = json.loads(self._file.read_text(encoding="utf-8"))
                self.day, self.count = str(data["day"]), int(data["count"])
            except (OSError, ValueError, KeyError, TypeError):
                log.warning("could not read %s; starting the daily count again", self._file)

    def today(self) -> int:
        """AI answers given so far today."""
        today = datetime.now(UTC).date().isoformat()
        if today != self.day:
            self.day, self.count = today, 0
        return self.count

    def reached(self, limit: int) -> bool:
        return self.today() >= limit

    def add(self, limit: int) -> None:
        self.today()
        self.count += 1
        if self.count in (int(limit * 0.8), limit):
            log.warning("AI answers today: %s of %s", self.count, limit)
        if not self._file:
            return
        try:
            self._file.parent.mkdir(parents=True, exist_ok=True)
            tmp = self._file.with_suffix(".tmp")
            tmp.write_text(json.dumps({"day": self.day, "count": self.count}), encoding="utf-8")
            tmp.replace(self._file)
        except OSError:
            log.warning("could not save %s", self._file)
