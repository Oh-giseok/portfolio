from fastapi.testclient import TestClient

from app.main import DEFAULT_ORIGINS, allowed_origins, create_app


def test_health():
    client = TestClient(create_app())
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_allowed_origins_default(monkeypatch):
    monkeypatch.delenv("FRONTEND_ORIGINS", raising=False)
    assert allowed_origins() == list(DEFAULT_ORIGINS)


def test_allowed_origins_from_env(monkeypatch):
    monkeypatch.setenv("FRONTEND_ORIGINS", " https://example.com , ,http://localhost:5173 ")
    assert allowed_origins() == ["https://example.com", "http://localhost:5173"]


def test_cors_allows_only_listed_origin(monkeypatch):
    monkeypatch.setenv("FRONTEND_ORIGINS", "http://localhost:5173")
    client = TestClient(create_app())

    allowed = client.get("/health", headers={"Origin": "http://localhost:5173"})
    assert allowed.headers.get("access-control-allow-origin") == "http://localhost:5173"

    blocked = client.get("/health", headers={"Origin": "https://evil.example"})
    assert "access-control-allow-origin" not in blocked.headers
