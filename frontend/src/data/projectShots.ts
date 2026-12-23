// 프로젝트 메인 화면 캡처. 메인 타일 카드에 쓴다. 캡처가 없는 프로젝트는 이름만 보인다.
import eatliciousMain from '../assets/projects/eatlicious-main.png'
import gemMain from '../assets/projects/gem-main.png'
import portfolioMain from '../assets/projects/portfolio-main.png'

export type ProjectShot = { src: string; width: number; height: number; alt: string }

/** key는 projects.json의 slug */
export const projectShots: Record<string, ProjectShot> = {
  eatlicious: {
    src: eatliciousMain,
    width: 630,
    height: 352,
    alt: 'Eatlicious 메인 화면. "냉장고를 열면 오늘의 메뉴가 보여요" 제목, 냉장고 사진으로 재료를 기록하는 버튼, 선반 네 칸에 식재료가 놓인 그림이 있다.',
  },
  gem: {
    src: gemMain,
    width: 630,
    height: 352,
    alt: 'GEM(글로벌 수출 관리) 메인 화면. 왼쪽 메뉴와 국가별 분석, 품목별 수요, 생산 시나리오 세 카드가 놓여 있다.',
  },
  'portfolio-site': {
    src: portfolioMain,
    width: 640,
    height: 400,
    alt: '포트폴리오 메인 화면. Intro, About, Skills, Experience, Portfolio, Contact 여섯 타일이 3열 2행으로 놓여 있다.',
  },
}
