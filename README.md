# 오기석 포트폴리오

7년 동안 퍼블리셔로 화면을 만들어 온 프론트엔드 중심 풀스택 개발자 오기석의 포트폴리오 사이트입니다. 기획, 디자인, 프론트엔드, 백엔드를 혼자 만들었습니다.

- 배포 주소: <https://portfolio-psi-dusky-bth4lzuhsh.vercel.app> (프론트는 Vercel, 챗봇 백엔드는 Railway, [배포 안내](docs/deploy.md))
- 상태: 본문과 챗봇을 완성해 배포했습니다.

## 화면 구성

메인은 4개 타일 격자입니다([D-06](docs/decisions.md)). 타일을 누르면 그 타일의 배경이 화면 전체로 커지며 섹션이 열리고, 닫으면 원래 타일 자리로 줄어듭니다. 오른쪽 아래 Contact 버튼은 어느 화면에서든 연락 창을 열고, 그 아래 버튼은 챗봇을 엽니다.

| 주소 | 내용 |
|---|---|
| `/` | 타일 격자 |
| `/intro` | 키워드를 끌어 "저는 [ ] 개발자" 문장을 바꾸는 소개 |
| `/about` | 성과 수치, 걸어온 길(교육·경력 타임라인), 일하는 방식 |
| `/skills` | 기술과 그 기술을 쓴 곳 |
| `/projects` | 프로젝트 목록 (시연 화면 격자) |
| `/projects/:slug` | 프로젝트 상세 (맡은 범위, 코드 발췌, 해결한 문제) |

예전 주소 `/experience`, `/contact`는 `/about`으로, `/portfolio`·`/portfolio/:slug`는 `/projects`·`/projects/:slug`로 연결됩니다.

## 기술

| 영역 | 기술 |
|---|---|
| 프론트엔드 | React 19, TypeScript, Vite, Tailwind CSS v4, Vitest, oxlint |
| 백엔드 | FastAPI, uv, pytest, ruff |
| AI | Google Gemini API 무료 구간 (OpenAI 호환 주소로 호출, [D-08](docs/decisions.md)) |

## 구현하면서 고민한 것

**타일이 화면 전체로 커지는 전환**
View Transitions API로 타일의 배경 층에만 전환 이름을 붙였습니다. 요소 전체를 키우면 글자까지 늘어나 보이기 때문에, 배경만 커지고 글자는 사라졌다 나타납니다. React에서는 `flushSync`로 전환 콜백 안에서 화면을 동기적으로 바꿉니다. 지원하지 않는 브라우저와 `prefers-reduced-motion` 설정에서는 전환 없이 바로 바꿉니다. → [`viewTransition.ts`](frontend/src/lib/viewTransition.ts)

**라우터 없이 주소 관리**
화면이 단순해서 라우터 라이브러리 대신 History API(`pushState`·`popstate`)로 주소와 화면을 맞췄습니다. 새로고침, 뒤로 가기, 새 탭 열기가 모두 됩니다. 격자에서 연 섹션을 닫을 때는 `history.back()`으로 돌아가 방문 기록이 쌓이지 않습니다. → [`routes.ts`](frontend/src/lib/routes.ts), [`App.tsx`](frontend/src/App.tsx)

**끌어 놓는 키워드와 대체 입력**
포인터 이벤트로 끌기를 만들고, 5px 넘게 움직여야 끌기로 봅니다. 끌기가 어려운 사용자를 위해 누르기와 키보드로도 같은 동작을 할 수 있고, 바뀐 설명은 `aria-live`로 알립니다. → [`KeywordHero.tsx`](frontend/src/components/KeywordHero.tsx)

**시연 화면과 코드 발췌**
프로젝트 목록은 배포한 사이트의 시연 영상이나 캡처를 브라우저 창 모양 안에 보여 줍니다. 화면에 보이는 카드만 재생하고, 동작 줄이기 설정에서는 멈춰 둡니다. 상세의 "내 담당" 항목은 실제 코드 발췌를 열어 볼 수 있습니다. 팀 프로젝트는 `git blame`으로 확인한 본인 작성 줄만 옮기고, 커밋을 고정한 GitHub 링크를 붙였습니다. 링크 형식과 발췌 위치는 테스트로 확인합니다. → [`ProjectsPanel.tsx`](frontend/src/components/panels/ProjectsPanel.tsx), [`projectCode.json`](frontend/src/data/projectCode.json), [`projectCode.test.ts`](frontend/src/data/projectCode.test.ts)

**본문 데이터 하나로 사이트와 챗봇을 함께**
포트폴리오 본문은 [`frontend/src/data`](frontend/src/data)의 JSON으로 관리합니다. 백엔드가 꺼져도 본문은 그대로 보입니다. 챗봇도 같은 JSON을 근거로 답하므로, 본문을 고치면 챗봇 답도 함께 바뀝니다. → [`profile_data.py`](backend/app/profile_data.py)

**"저에 대해 물어보세요" 챗봇**
FastAPI의 `POST /api/chat`이 AI를 호출합니다. API 키는 백엔드 `.env`에만 둡니다. 공개 주소라 남용을 막는 한도를 두었습니다([D-09](docs/decisions.md)).

- 질문은 300자까지 받고, 프론트와 백엔드에서 모두 확인합니다.
- 한 IP당 1분에 5번, 하루 30번까지 묻고, 사이트 전체로는 하루 300번까지 답합니다.
- 이어 묻기를 위해 최근 대화 6개만 함께 보냅니다.
- 서버가 꺼지거나 한도를 넘거나 AI 호출이 실패하면 대화창 안에만 안내하고, 나머지 화면은 그대로 동작합니다.

답변 근거와 개인정보 처리 기준은 [챗봇 기준](docs/chatbot.md)에 있습니다. → [`chat.py`](backend/app/chat.py), [`limits.py`](backend/app/limits.py), [`Chatbot.tsx`](frontend/src/components/Chatbot.tsx)

**AI 코딩 에이전트의 작업 규칙 (하네스 엔지니어링)**
AI 코딩 에이전트와 함께 만들면서, 에이전트가 따를 규칙을 [`AGENTS.md`](AGENTS.md)에 정했습니다. 다음 규칙이 들어 있습니다.

- 요청 범위만 바꾸기
- 실제로 실행한 명령만 보고하기
- 변경 뒤 검증 명령 실행하기
- 미정 항목은 [결정 목록](docs/decisions.md)에 제안한 뒤 승인받고 반영하기
- 공개 레포의 비밀값·개인정보 지키기

사람과 에이전트가 같은 규칙을 따릅니다.

**접근성**
섹션이 열리면 제목으로, 닫히면 원래 타일로 포커스를 옮깁니다. 프로젝트 상세에서 목록으로 돌아오면 방금 본 프로젝트 카드로 포커스가 돌아갑니다. Esc로 닫을 수 있고, 360px 폭에서도 레이아웃이 깨지지 않게 만들었습니다.

## 실행

```bash
# 프론트엔드 (localhost:5173)
cd frontend
npm install
npm run dev

# 백엔드 (localhost:8000). 챗봇을 쓰려면 .env.example을 .env로 복사하고 AI 키를 채운다
cd backend
uv sync
uv run --env-file .env uvicorn app.main:app --reload

# 이력서 PDF (frontend/public/resume.pdf). 사이트 데이터를 고친 뒤 레포 루트에서 실행. Chrome 필요
uv run --no-project python scripts/resume.py
```

백엔드를 켜지 않아도 본문은 모두 보이고, 챗봇만 안내 문구와 이메일을 보여 줍니다. 검사 명령은 [AGENTS.md](AGENTS.md)의 "명령" 표에 있습니다. push와 pull request마다 GitHub Actions가 같은 검사를 프론트·백엔드 따로 돌립니다. → [`ci.yml`](.github/workflows/ci.yml)

## 문서

- [결정 목록](docs/decisions.md): 정한 것과 아직 정하지 않은 것
- [챗봇 기준](docs/chatbot.md): 답변 근거, 답변 규칙, 방문자 정보 처리
- [배포 안내](docs/deploy.md): Vercel·Railway 설정 값과 배포 뒤 확인할 것
- [와이어프레임](docs/wireframe.md): 화면 배치와 이동 흐름
- [ERD (초안)](docs/erd.md): 챗봇용 테이블 제안
- [경력](docs/career.md), [팀 프로젝트 기여](docs/team-projects.md): 본문 데이터의 원자료
