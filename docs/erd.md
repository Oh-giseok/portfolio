# ERD (초안)

> 상태: **제안**. DB 종류([결정 목록](decisions.md) D-01)와 챗봇 대화 로그 저장 여부(D-05)가 정해지면 확정합니다.

- 기준일: 2026-12-21
- 포트폴리오 본문(소개·기술·경력·프로젝트)은 `frontend/src/data`의 JSON이라 DB에 넣지 않습니다(AGENTS.md 1장).
- DB는 챗봇에만 씁니다: 요청 제한, 일일 사용 한도, (선택) 대화 로그.
- 방문자 개인정보는 저장하지 않습니다(AGENTS.md 5장). IP는 원문 대신 해시만 씁니다.

## 1. 관계도

```mermaid
erDiagram
    CHAT_SESSION ||--o{ CHAT_MESSAGE : "주고받은 메시지 (선택)"
    CHAT_SESSION ||--o{ RATE_LIMIT : "세션 기준 제한"

    CHAT_SESSION {
        uuid id PK "브라우저가 만든 무작위 값"
        timestamptz created_at
        timestamptz last_seen_at
    }

    CHAT_MESSAGE {
        bigint id PK
        uuid session_id FK
        varchar role "user 또는 assistant"
        text content "입력 길이 제한 적용"
        int token_count "비용 계산용"
        timestamptz created_at
    }

    RATE_LIMIT {
        varchar subject PK "ip:해시 또는 session:id"
        timestamptz window_start PK "제한 구간 시작"
        int request_count
    }

    DAILY_USAGE {
        date usage_date PK "서비스 전체 기준 하루"
        int request_count
        int token_count
    }
```

## 2. 테이블 설명

| 테이블 | 용도 | 필수 여부 | 보관 기간 (제안) |
|---|---|---|---|
| `CHAT_SESSION` | 세션별 요청 제한과 메시지를 묶는 단위. 로그인 없음 | 요청 제한을 세션 기준으로 할 때 | 마지막 사용 후 30일 |
| `CHAT_MESSAGE` | 질문 품질 개선용 대화 로그 | **선택 (D-05)** | 30일 |
| `RATE_LIMIT` | IP·세션별 짧은 구간(예: 1분, 1시간) 요청 수 | 필수 (메모리로 대체 가능) | 구간이 끝나면 삭제 |
| `DAILY_USAGE` | 서비스 전체의 하루 요청·토큰 수. 한도를 넘으면 챗봇 안내 문구 표시 | 필수 | 90일 |

- `RATE_LIMIT.subject`의 IP는 서버 비밀값으로 만든 해시(HMAC)만 저장합니다. 원래 IP는 남기지 않습니다.
- `RATE_LIMIT`과 `CHAT_SESSION`의 관계는 `subject`가 `session:` 으로 시작할 때만 성립하는 논리적 관계입니다. 외래 키는 걸지 않습니다.
- 보관 기간과 목적이 정해지면 `docs/chatbot.md`에 적습니다(AGENTS.md 5장).

## 3. 단계별 구성

| 단계 | 테이블 | DB |
|---|---|---|
| 1. 챗봇 첫 공개 | 없음 (요청 제한·일일 한도를 서버 메모리에) | 없음 (D-01 A안) |
| 2. 재시작해도 한도 유지 | `RATE_LIMIT`, `DAILY_USAGE` | SQLite(개발) / 관리형 Postgres(배포) |
| 3. 대화 로그 저장 | 위 + `CHAT_SESSION`, `CHAT_MESSAGE` | 같음 |

**제안**: 1단계로 시작하고, 배포처에서 서버가 재시작될 때 한도가 초기화되는 게 문제가 되면 2단계로 갑니다. 대화 로그(3단계)는 꼭 필요하다는 이유가 생길 때만 넣습니다.
