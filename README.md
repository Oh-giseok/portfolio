# 오기석 포트폴리오

약 7년 동안 퍼블리셔로 화면을 만들어 온 프론트엔드 개발자 오기석의 포트폴리오 사이트입니다. 기획, 디자인, 프론트엔드, 백엔드를 혼자 만들고 있습니다.

- 배포 주소: 미정
- 상태: 진행 중 (챗봇 미구현)

## 화면 구성

메인은 6개 타일 격자입니다. 타일을 누르면 그 타일의 배경이 화면 전체로 커지며 섹션이 열리고, 닫으면 원래 타일 자리로 줄어듭니다.

| 주소 | 내용 |
|---|---|
| `/` | 타일 격자 |
| `/intro` | 키워드를 끌어 "저는 [ ] 개발자" 문장을 바꾸는 소개 |
| `/about`, `/skills`, `/experience` | 소개, 기술, 경력 |
| `/portfolio`, `/portfolio/:slug` | 프로젝트 목록과 상세 (문제 → 원인 → 해결) |
| `/contact` | 연락처 |

## 기술

| 영역 | 기술 |
|---|---|
| 프론트엔드 | React 19, TypeScript, Vite, Tailwind CSS v4, Vitest, oxlint |
| 백엔드 | FastAPI, uv, pytest, ruff |

## 구현하면서 고민한 것

**타일이 화면 전체로 커지는 전환**
View Transitions API로 타일의 배경 층에만 전환 이름을 붙였습니다. 요소 전체를 키우면 글자까지 늘어나 보이기 때문에, 배경만 커지고 글자는 사라졌다 나타납니다. React에서는 `flushSync`로 전환 콜백 안에서 화면을 동기적으로 바꿉니다. 지원하지 않는 브라우저와 `prefers-reduced-motion` 설정에서는 전환 없이 바로 바꿉니다. → [`viewTransition.ts`](frontend/src/lib/viewTransition.ts)

**라우터 없이 주소 관리**
화면이 단순해서 라우터 라이브러리 대신 History API(`pushState`·`popstate`)로 주소와 화면을 맞췄습니다. 새로고침, 뒤로 가기, 새 탭 열기가 모두 됩니다. 격자에서 연 섹션을 닫을 때는 `history.back()`으로 돌아가 방문 기록이 쌓이지 않습니다. → [`routes.ts`](frontend/src/lib/routes.ts), [`App.tsx`](frontend/src/App.tsx)

**끌어 놓는 키워드와 대체 입력**
포인터 이벤트로 끌기를 만들고, 5px 넘게 움직여야 끌기로 봅니다. 끌기가 어려운 사용자를 위해 누르기와 키보드로도 같은 동작을 할 수 있고, 바뀐 설명은 `aria-live`로 알립니다. → [`KeywordHero.tsx`](frontend/src/components/KeywordHero.tsx)

**백엔드가 꺼져도 보이는 본문**
포트폴리오 본문은 [`frontend/src/data`](frontend/src/data)의 JSON으로 관리합니다. 백엔드는 챗봇과 요청 제한만 맡을 예정입니다.

**AI 코딩 에이전트의 작업 규칙 (하네스 엔지니어링)**
AI 코딩 에이전트와 함께 만들면서, 에이전트가 따를 규칙을 [`AGENTS.md`](AGENTS.md)에 정했습니다. 요청 범위만 바꾸기, 실제로 실행한 명령만 보고하기, 변경 뒤 검증 명령 실행, 미정 항목은 [결정 목록](docs/decisions.md)에 제안한 뒤 승인받고 반영하기, 공개 레포의 비밀값·개인정보 규칙이 들어 있습니다. 사람과 에이전트가 같은 규칙을 따릅니다.

**접근성**
섹션이 열리면 제목으로, 닫히면 원래 타일로 포커스를 옮깁니다. Esc로 닫을 수 있고, 360px 폭에서도 레이아웃이 깨지지 않게 만들었습니다.

## 실행

```bash
# 프론트엔드 (localhost:5173)
cd frontend
npm install
npm run dev

# 백엔드 (localhost:8000)
cd backend
uv sync
uv run uvicorn app.main:app --reload
```

검사 명령은 [AGENTS.md](AGENTS.md)의 "명령" 표에 있습니다.

## 문서

- [결정 목록](docs/decisions.md): 정한 것과 아직 정하지 않은 것
- [와이어프레임](docs/wireframe.md): 화면 배치와 이동 흐름
- [ERD (초안)](docs/erd.md): 챗봇용 테이블 제안
- [경력](docs/career.md), [팀 프로젝트 기여](docs/team-projects.md): 본문 데이터의 원자료
