// 기술 모달에 보여 줄 실제 작업 화면 캡처. 코드로 보여 줄 수 없는 도구(Sourcetree 등)에 쓴다.
import figmaStoryBoard from '../assets/skills/figma-story-board.png'
import sourcetreeHistory from '../assets/skills/sourcetree-history.png'
import confluenceLogo from '../assets/logos/confluence.svg'
import jiraLogo from '../assets/logos/jira.svg'
import notionLogo from '../assets/logos/notion.svg'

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
    caption: '포트폴리오 레포를 Sourcetree로 관리하는 화면. 커밋을 목적별로 나누고 type: 요약 형식을 지킨다.',
  },
}

/** 모달 제목 옆에 보여 줄 도구 로고 (Simple Icons, CC0). 장식이라 대체 텍스트는 비운다 */
export const skillLogos: Record<string, string> = {
  Jira: jiraLogo,
  Confluence: confluenceLogo,
  Notion: notionLogo,
}
