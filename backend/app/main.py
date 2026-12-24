"""포트폴리오 백엔드.

챗봇과 그에 필요한 기능(요청 제한, 로그)만 맡는다. 포트폴리오 본문은 프론트엔드의 정적 데이터로
표시하므로, 이 서버가 꺼져 있어도 본문은 보인다(AGENTS.md 1장).

상태 확인(/health)과 챗봇(/api/chat, app/chat.py)이 있다. 챗봇 기준은 docs/chatbot.md에 있다.
"""

import os

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware

from app.ai import AIConfig, Answerer, make_answerer
from app.chat import error, router
from app.limits import RateLimiter
from app.profile_data import load_profile_text

# 로컬 개발 주소. 배포 도메인은 배포처(docs/decisions.md D-02)를 정한 뒤 FRONTEND_ORIGINS로 넣는다.
DEFAULT_ORIGINS = ("http://localhost:5173", "http://127.0.0.1:5173")


def allowed_origins() -> list[str]:
    """CORS 허용 주소. FRONTEND_ORIGINS(쉼표로 구분)가 있으면 그것만 쓴다."""
    raw = os.getenv("FRONTEND_ORIGINS", "")
    origins = [origin.strip() for origin in raw.split(",") if origin.strip()]
    return origins or list(DEFAULT_ORIGINS)


def create_app(answer: Answerer | None = None, limiter: RateLimiter | None = None) -> FastAPI:
    """answer를 넘기지 않으면 환경 변수(AI_*)로 만든다. 테스트에서는 가짜 응답을 넘긴다."""
    app = FastAPI(title="Portfolio API", docs_url="/docs", redoc_url=None)
    if answer is None:
        config = AIConfig.from_env()
        answer = make_answerer(config) if config else None
    app.state.answer = answer
    app.state.limiter = limiter or RateLimiter()
    app.state.profile_text = load_profile_text()
    app.add_middleware(
        CORSMiddleware,
        allow_origins=allowed_origins(),
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
    )

    # 잘못된 요청은 422 대신 400과 안내 문구로 돌려준다(docs/chatbot.md 5장)
    @app.exception_handler(RequestValidationError)
    def invalid_request(_request: Request, _exc: RequestValidationError):
        return error("invalid")

    app.include_router(router)

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    return app


app = create_app()
