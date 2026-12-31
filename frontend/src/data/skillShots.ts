// 기술 모달에 보여 줄 실제 작업 화면 캡처. 코드로 보여 줄 수 없는 도구(Sourcetree, 배포 대시보드 등)에 쓴다.
// 배포 대시보드는 2026-12-23에 본인이 캡처해 준 것으로, 서비스·프로젝트 ID는 흐리게 처리하고 요금·프로모션 영역은 잘라 냈다.
import deployDocker from '../assets/skills/deploy-docker.jpg'
import deployNeon from '../assets/skills/deploy-neon.jpg'
import deployRailway from '../assets/skills/deploy-railway.jpg'
import deployRender from '../assets/skills/deploy-render.jpg'
import deployStreamlit from '../assets/skills/deploy-streamlit.jpg'
import deployVercel from '../assets/skills/deploy-vercel.jpg'
import figmaStoryBoard from '../assets/skills/figma-story-board.webp'
import sourcetreeHistory from '../assets/skills/sourcetree-history.webp'
import confluenceLogo from '../assets/logos/confluence.svg'
import jiraLogo from '../assets/logos/jira.svg'
import notionLogo from '../assets/logos/notion.svg'
import supabaseLogo from '../assets/logos/supabase.svg'

export type SkillShot = { src: string; width: number; height: number; alt: string; caption: string }

export const skillShots: Record<string, SkillShot> = {
  Figma: {
    src: figmaStoryBoard,
    width: 918,
    height: 927,
    alt: 'Story 팀 프로젝트의 FigJam 보드. 페이지별 URL 구조 표 두 개, 5story 로고, SNS 서비스 유스케이스 다이어그램(인증·게시물·스토리·릴스·메시지), 로그인 화면 와이어프레임이 놓여 있다.',
    caption: 'Story(팀 프로젝트) 기획 보드. URL 구조, 유스케이스 다이어그램, 로그인 화면 와이어프레임을 FigJam에 정리',
  },
  Sourcetree: {
    src: sourcetreeHistory,
    width: 1383,
    height: 688,
    alt: 'Sourcetree 히스토리 화면. 포트폴리오 레포의 giseok 브랜치에 feat, style, chore, docs 형식의 커밋이 목적별로 쌓여 있다.',
    caption: '포트폴리오 레포를 Sourcetree로 관리하는 화면. 커밋을 목적별로 나누고 type: 요약 형식 유지',
  },
  Vercel: {
    src: deployVercel,
    width: 809,
    height: 205,
    alt: 'Vercel 대시보드. eatlog 프로젝트가 eatlog-ten.vercel.app 주소로 배포되어 있고, 마지막 배포 커밋은 Oh-giseok/Eatlog 레포의 "1223 기석 : 개인 배포 Kakao 로그인 확인 기록"이다. 왼쪽에는 최근 30일 사용량이 보인다.',
    caption: 'Eatlog(팀 프로젝트) 웹을 Vercel에 배포한 화면. GitHub 커밋 시 자동 배포',
  },
  Railway: {
    src: deployRailway,
    width: 1160,
    height: 570,
    alt: 'Railway의 Eatlog 서비스 Deployments 탭. eatlog-production.up.railway.app 주소, 싱가포르(Southeast Asia) 리전, 1 Replica이고, 최신 배포가 ACTIVE·Deployment successful 상태다. 아래 기록에 이전 배포들이 있다.',
    caption: 'Eatlog(팀 프로젝트) FastAPI를 Railway에 Docker로 배포한 화면. 예약 처리 작업이 겹치지 않게 인스턴스 1개 유지',
  },
  Render: {
    src: deployRender,
    width: 1400,
    height: 474,
    alt: 'Render의 story-sns 웹 서비스 화면. Oh-giseok/story 레포와 연결되어 Live 상태이고, 배포 기록에 "Render 배포 복구: 외부 Postgres(Neon) 사용 및 데이터 이전 스크립트 추가" 배포가 있다. 서비스 ID는 흐리게 처리했다.',
    caption: 'Story(팀 프로젝트)를 Render에 배포한 화면. 30일 뒤 만료되는 Render 무료 DB 대신 외부 Postgres(Neon)로 옮겨 배포 복구',
  },
  Neon: {
    src: deployNeon,
    width: 1219,
    height: 447,
    alt: 'Neon 콘솔의 Eatlog 프로젝트 production 브랜치 개요. Postgres 데이터베이스 1개, 리전은 AWS Asia Pacific 1(싱가포르), Free plan이다. 브랜치와 프로젝트 ID는 흐리게 처리했다.',
    caption: 'Eatlog(팀 프로젝트) 개인 배포에 쓰는 Postgres(Neon). Railway와 같은 싱가포르 리전에 구성',
  },
  Docker: {
    src: deployDocker,
    width: 1268,
    height: 437,
    alt: 'Docker Desktop의 Containers 화면. ogs4777 이미지로 만든 stoic_gauss와 pybo-con(포트 555:5000) 컨테이너, 그리고 eatlog 컨테이너 묶음이 목록에 있다. 지금은 모두 멈춘 상태다.',
    caption: '로컬 Docker Desktop의 컨테이너 목록. 게시판(pybo) 실습 컨테이너와 Eatlog(팀 프로젝트) 컨테이너 묶음',
  },
  'Streamlit Community Cloud': {
    src: deployStreamlit,
    width: 1400,
    height: 284,
    alt: 'Streamlit Community Cloud의 oh-giseok 앱 목록. five-stack 레포 giseok 브랜치의 app.py(GEM)와, 과정 실습인 mask_app의 app_yolo.py가 배포되어 있다.',
    caption: 'GEM(팀 프로젝트, five-stack 레포)과 과정 실습 앱을 Streamlit Community Cloud에 배포한 목록',
  },
}

/** 모달 제목 옆에 보여 줄 도구 로고 (Simple Icons, CC0). 장식이라 대체 텍스트는 비운다 */
export const skillLogos: Record<string, string> = {
  Jira: jiraLogo,
  Confluence: confluenceLogo,
  Notion: notionLogo,
  Supabase: supabaseLogo,
}
