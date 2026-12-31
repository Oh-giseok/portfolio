// 포트폴리오 본문 데이터. 백엔드 없이 정적으로 표시한다(AGENTS.md 1장).
// 원자료는 docs/career.md, docs/team-projects.md 이다. 내용을 바꿀 때는 원자료와 함께 고친다.
import codeSamplesJson from './codeSamples.json'
import experienceJson from './experience.json'
import keywordsJson from './keywords.json'
import profileJson from './profile.json'
import projectCodeJson from './projectCode.json'
import projectsJson from './projects.json'
import skillsJson from './skills.json'

export type Profile = typeof profileJson
export type Experience = (typeof experienceJson)[number]
export type Skills = typeof skillsJson

export type ProjectCase = {
  title: string
  area: string
  /** 아래 항목은 원자료에 있을 때만 적는다. 없는 내용을 채우지 않는다. */
  problem?: string
  cause?: string
  solution: string
  result?: string
  keywords: string[]
}

export type Project = {
  /** 상세 주소(/projects/:slug). 비어 있으면 상세 페이지가 없다. */
  slug: string
  name: string
  meta: string
  period: string
  summary: string
  /** 목록에 보여 줄 한 줄 소개. 어떤 서비스의 웹사이트인지만 적는다 */
  oneLine: string
  /** 목록 카드에 보여 줄 내 담당 범위 한 줄. mine을 줄인 것으로, mine에 없는 내용은 쓰지 않는다 */
  role: string
  description: string
  /** 회사 사이트 캡처처럼 출처를 밝혀야 하는 화면의 출처. 소개 아래에 작은 글씨 한 줄로 보여 준다 */
  credit?: string
  tags: string[]
  stack: string[]
  /** 내 담당과 팀원 담당을 나눠 적는다(AGENTS.md 6장) */
  mine: string[]
  team: string[]
  cases: ProjectCase[]
  others: string[]
  note?: string
  /** href가 있으면 링크로, 없으면 status(미정·미구현 등)를 보여 준다 */
  links: { label: string; status: string; href?: string }[]
  status: string
}

export type Keyword = {
  id: string
  label: string
  /** 칸에 들어갈 때 보일 글자. 없으면 label */
  slot?: string
  desc: string
  /** 넓은 화면에서 키워드 영역 안의 위치(%) */
  x: number
  y: number
  /** 기울기(deg) */
  r: number
  /** 이 키워드에 쓰인 기술. 히어로 맨 위 줄에 보인다 */
  skills: string[]
  /** 크기: sm | md | lg. 없으면 md */
  size?: string
}

export const profile: Profile = profileJson
export const experience: Experience[] = experienceJson
export const projects: Project[] = projectsJson

export const findProject = (slug: string): Project | undefined =>
  slug ? projects.find((p) => p.slug === slug) : undefined
export const skills: Skills = skillsJson
export const defaultKeyword: Omit<Keyword, 'x' | 'y' | 'r'> = keywordsJson.default
export const keywords: Keyword[] = keywordsJson.keywords

/**
 * 기술 모달에 보여 줄 실제 코드 발췌.
 * url이 없으면 이 레포의 파일이고, 원본과 같은지는 codeSamples.test.ts가 확인한다.
 * url이 있으면 공개 팀 프로젝트 레포의 특정 커밋(permalink)이라 내용이 바뀌지 않는다. 본인이 작성한 줄만 골랐다.
 * local이면 레포에 없는 교육 과정 실습 파일(로컬 보관)에서 옮긴 것이다.
 * example이면 공개할 수 없는 회사 실무를 설명하려고 새로 쓴 예시 코드다. 화면에 '예시 코드'로 표시한다.
 */
export type CodeSample = { file: string; lang: string; caption: string; code: string; project?: string; url?: string; local?: boolean; example?: boolean }
export const codeSamples: Record<string, CodeSample> = codeSamplesJson

/**
 * 상세 페이지 '내 담당' 항목별 코드. 프로젝트 slug → 항목 문장(project.mine과 똑같이) → 코드 발췌.
 * 팀 프로젝트 저장소에서 본인이 작성한 줄만 골라, 커밋에 고정된 GitHub 주소(url)로 연결한다.
 * 챗봇 근거 데이터에는 넣지 않는다(backend/app/profile_data.py).
 */
export const projectCode: Record<string, Record<string, CodeSample>> = projectCodeJson
