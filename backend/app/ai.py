"""AI 호출(docs/decisions.md D-08).

Google Gemini API를 OpenAI 호환 주소로 부른다.
제공사는 환경 변수(AI_BASE_URL, AI_MODEL)로만 정하므로,
다른 OpenAI 호환 제공사로 옮겨도 코드를 고치지 않는다.
"""

import logging
import os
from collections.abc import Callable
from dataclasses import dataclass

from openai import OpenAI, OpenAIError

logger = logging.getLogger(__name__)

Messages = list[dict[str, str]]
Answerer = Callable[[Messages], str]


class AIUnavailable(Exception):
    """AI 호출이 실패했거나 빈 답이 왔다. 프론트에는 "지금은 답할 수 없어요"로 안내한다."""


@dataclass(frozen=True)
class AIConfig:
    api_key: str
    base_url: str
    model: str
    # 아래 둘은 실제 키로 동작을 확인한 뒤 정한다(docs/chatbot.md 3장). 비우면 보내지 않는다.
    max_tokens: int | None = None
    reasoning_effort: str | None = None

    @classmethod
    def from_env(cls) -> "AIConfig | None":
        """필수 값(AI_API_KEY, AI_BASE_URL, AI_MODEL)이 하나라도 없으면 None(챗봇 꺼짐)."""
        api_key = os.getenv("AI_API_KEY", "").strip()
        base_url = os.getenv("AI_BASE_URL", "").strip()
        model = os.getenv("AI_MODEL", "").strip()
        if not (api_key and base_url and model):
            return None
        max_tokens = os.getenv("AI_MAX_TOKENS", "").strip()
        effort = os.getenv("AI_REASONING_EFFORT", "").strip()
        return cls(
            api_key=api_key,
            base_url=base_url,
            model=model,
            max_tokens=int(max_tokens) if max_tokens else None,
            reasoning_effort=effort or None,
        )


def make_answerer(config: AIConfig) -> Answerer:
    client = OpenAI(api_key=config.api_key, base_url=config.base_url, timeout=20, max_retries=1)

    def answer(messages: Messages) -> str:
        options: dict = {}
        if config.max_tokens:
            options["max_tokens"] = config.max_tokens
        if config.reasoning_effort:
            options["reasoning_effort"] = config.reasoning_effort
        try:
            response = client.chat.completions.create(
                model=config.model, messages=messages, **options
            )
        except OpenAIError as error:
            # 질문 내용은 남기지 않고 오류 종류만 남긴다(docs/chatbot.md 4장)
            logger.warning("AI 호출 실패: %s", type(error).__name__)
            raise AIUnavailable from error
        text = (response.choices[0].message.content or "").strip() if response.choices else ""
        if not text:
            logger.warning("AI 응답이 비어 있음")
            raise AIUnavailable
        return text

    return answer
