# 배포 안내

프론트는 Vercel, 챗봇 백엔드는 Railway에 올립니다([D-02](decisions.md)). 2026-12-29 기준입니다.
계정 연결, 키 입력, 도메인 확인은 배포처 화면에서 직접 합니다. 비밀값은 배포처의 환경 변수에만 넣고 레포에는 올리지 않습니다.

| 대상 | 주소 |
|---|---|
| 사이트 (Vercel) | <https://portfolio-psi-dusky-bth4lzuhsh.vercel.app> |
| 챗봇 백엔드 (Railway, Southeast Asia) | <https://portfolio-production-04a6fa9d.up.railway.app> |

순서는 **백엔드 → 프론트 → 백엔드 CORS 마무리**입니다. 프론트가 백엔드 주소를 알아야 하고, 백엔드는 프론트 주소를 알아야 하기 때문입니다.

## 0. Railway 플랜 (Hobby)

백엔드는 Railway Hobby 플랜(월 $5, 사용량 $5 포함)에 둡니다([D-02](decisions.md)).

1. Railway 대시보드의 **Upgrade**에서 Hobby를 고르고 결제 수단을 등록합니다.
2. 워크스페이스 설정의 **Usage**에서 사용량 상한(usage limit)을 정합니다(예: $5). 정하지 않으면 $5를 넘은 만큼 계속 청구됩니다.
3. 체험 기간이 끝나 멈춘 기존 프로젝트(Eatlicious, Eatlog 백엔드)는 플랜을 바꾼 뒤 각 서비스에서 **Redeploy**해야 다시 켜집니다. 배포 기록은 지워졌지만 설정과 변수는 남아 있습니다.
4. 며칠 뒤 Usage 화면에서 실제 사용량을 봅니다. 세 서비스(Eatlicious, Eatlog API, 포트폴리오 챗봇)를 합쳐 $5 안쪽이 예상치입니다.

## 1. 백엔드 (Railway)

레포의 [`backend/Dockerfile`](../backend/Dockerfile)로 이미지를 만듭니다. 챗봇이 사이트 본문 데이터(`frontend/src/data`)를 함께 읽으므로 빌드 위치는 레포 루트입니다.

1. Railway에서 **New Project → Deploy from GitHub repo → `Oh-giseok/portfolio`** 를 고릅니다.
2. 서비스 **Settings**:
   - **Root Directory:** 비워 둡니다(레포 루트).
   - **Branch:** `main`
   - **Healthcheck Path:** `/health`
   - **Replicas:** 1. 요청 수를 서버 메모리에서 세므로 1대로 둡니다([챗봇 기준 3장](chatbot.md)).
3. 서비스 **Variables**:

   | 이름 | 값 |
   |---|---|
   | `RAILWAY_DOCKERFILE_PATH` | `backend/Dockerfile` |
   | `AI_API_KEY` | Google AI Studio에서 발급한 키 |
   | `AI_BASE_URL` | `https://generativelanguage.googleapis.com/v1beta/openai/` |
   | `AI_MODEL` | `gemini-3.5-flash-lite` |
   | `CLIENT_IP_HEADER` | `X-Real-IP` |
   | `FRONTEND_ORIGINS` | 3단계에서 넣습니다 |

   `AI_MAX_TOKENS`, `AI_REASONING_EFFORT`는 로컬 `.env`에 넣은 값이 있으면 같게 넣습니다.

   값은 한 줄로 넣습니다. 여러 줄을 복사해 값 중간에 줄바꿈이 들어가면 서버가 시작하다 멈춰 헬스체크에 실패합니다(2026-12-31 `AI_BASE_URL`에서 겪음). `AI_*` 세 값 중 하나라도 없으면 서버는 뜨지만 챗봇은 "지금은 답할 수 없어요"만 돌려줍니다.
4. **Settings → Networking → Generate Domain** 으로 공개 주소를 만듭니다. 예: `https://portfolio-api-production.up.railway.app`
5. 브라우저에서 `<백엔드 주소>/health`가 `{"status":"ok"}`인지 확인합니다.

## 2. 프론트 (Vercel)

1. Vercel에서 **Add New → Project → `Oh-giseok/portfolio`** 를 가져옵니다.
2. 설정:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite (빌드 `npm run build`, 출력 `dist`는 자동으로 잡힘)
3. **Environment Variables:** `VITE_CHAT_API_URL` = 1단계의 백엔드 주소(끝에 `/` 없이).
   빌드할 때 코드에 들어가는 값이라, 바꾼 뒤에는 다시 배포(Redeploy)해야 반영됩니다.
4. 배포가 끝나면 주소를 확인합니다. 예: `https://oh-giseok-portfolio.vercel.app`

`frontend/vercel.json`이 모든 주소를 `index.html`로 보내므로 `/about`, `/portfolio/gem`으로 바로 들어와도 열립니다.

## 3. 백엔드 CORS 마무리

1. Railway **Variables**에 `FRONTEND_ORIGINS` = 2단계의 프론트 주소(끝에 `/` 없이)를 넣습니다. 커스텀 도메인을 붙이면 쉼표로 이어 적습니다.
2. 변수를 바꾸면 Railway가 다시 배포합니다.

Vercel의 PR 미리보기 주소는 매번 바뀌어 CORS에 넣지 않습니다. 미리보기에서는 챗봇이 "지금은 답할 수 없어요" 안내를 보여 주고 본문은 그대로 보입니다.

## 4. 배포 뒤 확인

| 확인 | 방법 | 기대 결과 |
|---|---|---|
| 주소 바로 열기 | `/about`, `/portfolio/gem`을 새 탭으로 연다 | 404 없이 해당 화면 |
| 챗봇 | 사이트에서 "경력 알려 주세요"를 묻는다 | 1인칭 답변 |
| CORS | 브라우저 개발자 도구 Console | CORS 오류 없음 |
| IP별 한도 | 1분 안에 6번 묻는다 | 6번째에 "잠시 뒤 다시 물어봐 주세요" |
| IP 헤더 | 아래 명령을 1분 안에 6번 실행한다 | 6번째에 `rate_limited` |

IP 헤더 확인은 방문자가 `X-Real-IP`를 직접 바꿔 보내도 한도를 피하지 못하는지 보는 것입니다. Railway 문서는 이 헤더를 방문자 IP로 안내하지만, 직접 보낸 값을 덮어쓰는지는 적혀 있지 않습니다.

```sh
# 매번 다른 가짜 IP를 보낸다. 덮어쓰지 않는다면 6번째도 200이 나온다
curl -s -X POST "<백엔드 주소>/api/chat" -H "Content-Type: application/json" \
  -H "X-Real-IP: 10.0.0.$RANDOM" -d '{"question":"안녕"}'
```

2026-12-31 확인에서는 요청마다 다른 가짜 `X-Real-IP`를 보내도 6번째에 `rate_limited`가 나왔습니다. Railway가 이 헤더를 실제 방문자 IP로 덮어씁니다.

6번째도 통과하면 헤더를 믿을 수 없다는 뜻입니다. 그때는 `CLIENT_IP_HEADER`를 비우고(모든 방문자가 한도 하나를 같이 씀) 다른 방법을 [결정 목록](decisions.md)에 제안합니다. 하루 전체 한도와 Gemini 무료 한도는 어느 경우에도 그대로 동작합니다.

## 5. 배포 주소가 정해진 뒤 할 일

- `frontend/index.html`에 `og:url`, `og:image`(링크 미리보기 이미지)를 넣습니다. (2026-12-31 완료, 이미지는 `frontend/public/og-image.jpg`)
- README와 GitHub 레포 정보(About의 Website)에 사이트 주소를 적습니다. (README 완료, GitHub About은 직접 입력)
- 주소를 바꾸면 이 문서 위의 표, `index.html`의 `og:url`·`og:image`, `projects.json`의 배포 주소, README, Railway `FRONTEND_ORIGINS`를 함께 고칩니다.

## 6. 배포 기록

| 날짜 | 확인 | 결과 |
|---|---|---|
| 2026-12-31 | 백엔드 `/health` | 200 `{"status":"ok"}` |
| 2026-12-31 | 백엔드에 "경력 알려 주세요" 질문 | 200, 1인칭 답변과 근거 표시 |
| 2026-12-31 | 허용되지 않은 출처·`localhost`에서 CORS 사전 요청 | 400 |
| 2026-12-31 | 사이트 주소에서 CORS 사전 요청 | 200, 사이트 주소 허용 |
| 2026-12-31 | 가짜 `X-Real-IP`를 바꿔 가며 1분 안에 6번 질문 | 6번째 `rate_limited` |
| 2026-12-31 | `/`, `/about`, `/portfolio/gem` 바로 열기 | 모두 200 |
| 2026-12-31 | 360px에서 첫 화면 가로 넘침, 챗봇 질문 | 넘침 없음, 답변 표시 |
