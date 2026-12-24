"""챗봇 요청 수 제한(docs/decisions.md D-09).

서버 1대를 전제로 메모리에서 센다. 서버를 다시 켜면 숫자가 처음부터 다시 세어진다.
IP는 숫자를 세는 데만 쓰고 파일이나 DB에 남기지 않는다(docs/chatbot.md 4장).
"""

import threading
import time
from collections import deque
from collections.abc import Callable
from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone

KST = timezone(timedelta(hours=9))


@dataclass(frozen=True)
class Limits:
    per_minute: int = 5
    per_day: int = 30
    total_per_day: int = 300


def today_kst() -> date:
    return datetime.now(KST).date()


class RateLimiter:
    """IP별 1분·하루 한도와 사이트 전체 하루 한도를 센다. 하루 기준은 한국 시간 자정이다."""

    def __init__(
        self,
        limits: Limits | None = None,
        now: Callable[[], float] = time.monotonic,
        today: Callable[[], date] = today_kst,
    ) -> None:
        self.limits = limits or Limits()
        self._now = now
        self._today = today
        self._lock = threading.Lock()
        self._recent: dict[str, deque[float]] = {}
        self._daily: dict[str, int] = {}
        self._total = 0
        self._day = today()

    def check(self, key: str) -> str | None:
        """요청 하나를 센다. 한도 안이면 None, 넘었으면 rate_limited나 daily_limit."""
        with self._lock:
            day = self._today()
            if day != self._day:
                self._day = day
                self._daily.clear()
                self._total = 0

            if self._total >= self.limits.total_per_day:
                return "daily_limit"

            now = self._now()
            recent = self._recent.setdefault(key, deque())
            while recent and now - recent[0] >= 60:
                recent.popleft()
            if (
                len(recent) >= self.limits.per_minute
                or self._daily.get(key, 0) >= self.limits.per_day
            ):
                return "rate_limited"

            recent.append(now)
            self._daily[key] = self._daily.get(key, 0) + 1
            self._total += 1
            self._forget_idle(now)
            return None

    def _forget_idle(self, now: float) -> None:
        # 1분 동안 요청이 없는 IP의 기록은 지워 메모리가 계속 늘지 않게 한다
        idle = [key for key, times in self._recent.items() if not times or now - times[-1] >= 60]
        for key in idle:
            del self._recent[key]
