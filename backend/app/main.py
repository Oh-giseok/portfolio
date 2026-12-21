"""포트폴리오 백엔드.

챗봇과 그에 필요한 기능(요청 제한, 로그)만 맡는다. 포트폴리오 본문은 프론트엔드의 정적 데이터로
표시하므로, 이 서버가 꺼져 있어도 본문은 보인다(AGENTS.md 1장).

현재는 상태 확인(/health)만 있다. 챗봇(/api/chat)은 아직 만들지 않았다.
"""

import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# 로컬 개발 주소. 배포 도메인은 배포처(docs/decisions.md D-02)를 정한 뒤 FRONTEND_ORIGINS로 넣는다.
DEFAULT_ORIGINS = ("http://localhost:5173", "http://127.0.0.1:5173")


def allowed_origins() -> list[str]:
    """CORS 허용 주소. FRONTEND_ORIGINS(쉼표로 구분)가 있으면 그것만 쓴다."""
    raw = os.getenv("FRONTEND_ORIGINS", "")
    origins = [origin.strip() for origin in raw.split(",") if origin.strip()]
    return origins or list(DEFAULT_ORIGINS)


def create_app() -> FastAPI:
    app = FastAPI(title="Portfolio API", docs_url="/docs", redoc_url=None)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=allowed_origins(),
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type"],
    )

    @app.get("/health")
    def health() -> dict[str, str]:
        return {"status": "ok"}

    return app


app = create_app()
