# 와이어프레임

지금 구현된 화면(`frontend/`)의 배치와 이동 흐름입니다. 색과 글꼴은 [결정 목록](decisions.md) D-03(D 구조 + "하늘 + 종이 질감" 톤)을 따르고, 여기서는 배치만 다룹니다.

- 기준일: 2026-12-21, 섹션 구성 변경 2026-12-24 ([결정 목록](decisions.md) D-06)
- 화면이 바뀌면 이 문서도 함께 고칩니다.
- 그림은 [Mermaid](https://mermaid.js.org/)로 그렸습니다. GitHub에서 그림으로 보입니다.

## 1. 화면 이동 흐름

```mermaid
flowchart LR
    grid["메인 / 타일 격자<br/>/"]

    subgraph sections["섹션 (타일 배경이 화면 전체로 커지며 열림)"]
        intro["소개<br/>/intro"]
        about["About<br/>/about"]
        skills["Skills (연한 파랑, 펼친 화면은 흰색)<br/>/skills"]
        port["Projects 목록<br/>/projects"]
    end

    detail["프로젝트 상세<br/>/projects/:slug"]

    grid -- "타일 클릭" --> sections
    sections -- "목록으로 · Esc · 뒤로 가기<br/>(원래 타일로 줄어듦)" --> grid
    port -- "카드 클릭" --> detail
    detail -- "← 프로젝트 목록 · 뒤로 가기" --> port
```

| 이동 | 주소 | 전환 | 포커스 |
|---|---|---|---|
| 격자 → 섹션 | `/` → `/about` 등 | 타일 배경이 화면 전체로 커짐 | 섹션 제목 |
| 섹션 → 격자 | → `/` | 화면이 원래 타일로 줄어듦 | 방금 연 타일 |
| 목록 → 상세 | `/projects` → `/projects/eatlog` | 바로 바뀜 | 상세 제목 |
| 상세 → 목록 | → `/projects` | 바로 바뀜 | 방금 본 카드 |

- 주소로 바로 들어와도 같은 화면이 열립니다. 모르는 주소는 격자로, 없는 프로젝트는 "없는 프로젝트예요" 안내로 갑니다.
- 합치기 전 주소 `/experience`, `/contact`는 About을 열고 주소 줄을 `/about`으로 바꿉니다.
- `prefers-reduced-motion` 설정이거나 View Transitions API를 지원하지 않는 브라우저에서는 전환 없이 바로 바뀝니다.

## 2. 메인 (타일 격자)

데스크톱(1024px 이상)은 3열 2줄, 태블릿(640px 이상)은 2열, 모바일은 1열입니다. 소개와 Projects는 두 칸을 차지하는 큰 타일입니다. 연락처는 오른쪽 아래 Contact 버튼으로 엽니다(2026-12-31 변경, 이전에는 격자 아래 대화 모양 카드).

```mermaid
block-beta
    columns 3
    intro["소개 (파랑, 두 칸)<br/>이름 · 바뀌는 한 줄 소개"]:2
    about["About (흰색, 펼친 화면은 파랑)<br/>퍼블리싱 → Vue.js → React·TypeScript → FastAPI·AI 진행선"]
    skills["Skills<br/>기술 두 줄이 반대로 흐름"]
    port["Projects (흰색, 두 칸)<br/>왼쪽 프로젝트 이름 목록, 오른쪽 브라우저 창에 화면이 차례로 바뀜"]:2
```

- 태블릿 2열은 [소개] / [About, Skills] / [Projects] 순서입니다.

타일 하나의 구성:

```mermaid
block-beta
    columns 1
    preview["미리보기 (가운데)"]
    foot["제목 ─────── 부제 (아래 선 위)"]
```

## 3. 섹션 화면 (공통)

```mermaid
block-beta
    columns 1
    close["← 목록으로 (오른쪽 위 고정)"]
    title["제목 h1"]
    lead["리드 문장"]
    body["본문: 섹션마다 다름"]
    chat["챗봇 버튼 (미구현, 오른쪽 아래 고정)"]
```

| 섹션 | 본문 |
|---|---|
| 소개 | 키워드 드래그 히어로 (아래 4번) |
| About | 핵심 수치 카드 4개, 걸어온 흐름(세로 타임라인), 경력(회사별 직함·기간·업무), 일하는 방식 카드 4개(제목·설명·근거) |
| Skills | 분야 버튼 + 큰 글자 기술 포스터 (분야를 고르면 해당 기술만 강조, 어디에 썼는지 표시) |
| Projects | 왼쪽 프로젝트 목록 + 오른쪽 시연 영상 (모바일은 줄마다 작은 영상) |

## 4. 소개 (키워드 드래그 히어로)

넓은 화면(1280px 이상)은 문장이 왼쪽, 키워드 18개가 오른쪽에 흩어집니다. 그보다 좁으면 키워드가 문장 아래에 줄지어 놓입니다.

```mermaid
block-beta
    columns 2
    block:left
        columns 1
        eyebrow["Frontend-focused Full-stack Developer — 기술 목록"]
        sentence["저는 [ 키워드 칸 ] 개발자<br/>오기석입니다."]
        desc["키워드 설명 (aria-live)"]
        hint["끌어 놓거나 눌러 보세요"]
    end
    block:right
        columns 3
        k1["키워드"] k2["키워드"] k3["키워드"]
        k4["키워드"] k5["고른 키워드 (강조색)"] k6["키워드"]
        k7["키워드"] k8["키워드"] k9["???"]
    end
```

- 키워드를 칸에 끌어 놓거나, 누르거나, Tab → Enter로 고릅니다. 칸을 누르면 기본 키워드로 돌아갑니다.
- 고른 키워드는 사라지지 않고 원래 자리에 강조색으로 남습니다.

## 5. 프로젝트 상세

```mermaid
block-beta
    columns 1
    back["← 프로젝트 목록"]
    block:hero
        columns 2
        info["분류 · 기간 / 이름 h1 / 소개<br/>GitHub · 배포 주소 버튼 / 사용 기술 칩"]
        video["시연 영상 (브라우저 창 틀)"]
    end
    role["01 담당 범위: 내 담당 목록 + 팀원 담당 (회색 상자)"]
    cases["02 해결한 문제: 접고 펴는 목록<br/>펼치면 문제 → 원인 → 해결 칸 · 결과 · 키워드"]
    others["03 그 밖에 한 일: 두 열 카드"]
    note["안내 문구 (있을 때만)"]
```

- 넓은 화면에서 섹션은 왼쪽에 번호·제목, 오른쪽에 내용을 둡니다. 내용이 없는 섹션은 빠지고 번호가 이어집니다.
- 문제·원인·결과는 원자료에 있을 때만 보입니다. 없는 내용을 채우지 않습니다.
- 퍼블리싱 실무 화면은 패션플러스 기획전 페이지를 본인이 캡처한 것에서 잘라 썼습니다(출처: 패션플러스).
- 화면 캡처는 2026-12-23에 배포 사이트를 찍은 것입니다. Eatlog·Story의 로그인 후 화면은 본인이 캡처한 것을 16:9로 맞췄고(Story 스토리 줄의 얼굴 사진은 흐리게 처리), 포트폴리오는 배포 전이라 로컬 화면입니다.

## 6. 모바일 (360px)

```mermaid
block-beta
    columns 1
    t1["소개"]
    t2["About"]
    t3["Skills"]
    t4["Projects"]
    contactBtn["Contact 버튼 (오른쪽 아래 고정, 챗봇 버튼 위)<br/>누르면 미리 쓴 대화 모양 연락 창: 이메일 · 메일 보내기 · 주소 복사 → 전화 · GitHub · 이력서 PDF"]
    chat["챗봇 버튼 (오른쪽 아래 고정)"]
```

- 모든 화면에서 가로로 넘치지 않게 합니다(AGENTS.md 4장).
- 소개 화면은 위쪽 여백을 두어 "목록으로" 버튼과 문장이 겹치지 않게 합니다.
