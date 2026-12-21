// 포트폴리오 본문 데이터. 백엔드 없이 정적으로 표시한다(AGENTS.md 1장).
// 원자료는 docs/career.md, docs/team-projects.md 이다. 내용을 바꿀 때는 원자료와 함께 고친다.
import experienceJson from './experience.json'
import keywordsJson from './keywords.json'
import profileJson from './profile.json'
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
  /** 상세 주소(/portfolio/:slug). 비어 있으면 상세 페이지가 없다. */
  slug: string
  name: string
  meta: string
  period: string
  summary: string
  description: string
  tags: string[]
  stack: string[]
  /** 내 담당과 팀원 담당을 나눠 적는다(AGENTS.md 6장) */
  mine: string[]
  team: string[]
  cases: ProjectCase[]
  others: string[]
  note: string
  links: { label: string; status: string }[]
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
