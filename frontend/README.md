# 포트폴리오 프론트엔드

React, TypeScript, Vite, Tailwind CSS로 만든 포트폴리오 화면입니다. 메인은 6개 타일 격자이고, 타일을 누르면 그 배경이 화면 전체로 커지며 섹션이 열립니다(View Transitions API).

| 목적 | 명령 |
|---|---|
| 개발 서버 | `npm run dev` |
| 린트 | `npm run lint` |
| 타입 검사 | `npm run typecheck` |
| 테스트 | `npm test` |
| 빌드 | `npm run build` |

- 본문 데이터: `src/data/*.json` (원자료는 `docs/career.md`, `docs/team-projects.md`)
- 디자인 토큰: `src/index.css`의 `@theme`
- 섹션과 주소: `src/lib/routes.ts` (`/intro`, `/about`, `/skills`, `/experience`, `/portfolio`, `/contact`)
