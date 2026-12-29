# 챗봇 백엔드 배포 이미지(docs/deploy.md). 빌드 위치는 레포 루트다.
# 챗봇이 사이트 본문과 같은 데이터(frontend/src/data)를 읽으므로 그 폴더도 함께 넣는다.
#   docker build -f backend/Dockerfile -t portfolio-api .
FROM python:3.12-slim

COPY --from=ghcr.io/astral-sh/uv:0.13.12 /uv /bin/uv
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy PYTHONUNBUFFERED=1

WORKDIR /app/backend

# 의존성만 먼저 설치해 코드가 바뀌어도 이 단계는 캐시를 쓴다. 개발 도구(pytest, ruff)는 빼고 uv.lock 그대로 설치한다
COPY backend/pyproject.toml backend/uv.lock ./
RUN uv sync --locked --no-dev --no-install-project

COPY backend/app ./app
COPY frontend/src/data /app/frontend/src/data

ENV PATH="/app/backend/.venv/bin:$PATH"

# 비밀값은 이미지에 넣지 않고 배포처의 환경 변수로 받는다. PORT는 배포처가 정해 준다
CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
