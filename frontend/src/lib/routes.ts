// 섹션과 주소(/about, /portfolio/eatlog 등)의 대응. 라우터 라이브러리 없이 History API로 이동한다.

/** 메인 격자에 놓이는 순서이기도 하다 (docs/decisions.md D-06) */
export const SECTION_IDS = ['intro', 'about', 'skills', 'portfolio'] as const

export type SectionId = (typeof SECTION_IDS)[number]

/** section이 null이면 격자(메인). project는 portfolio 섹션의 상세 페이지에서만 쓴다. */
export type Route = { section: SectionId | null; project: string | null }

const isSectionId = (value: string): value is SectionId =>
  (SECTION_IDS as readonly string[]).includes(value)

const SLUG = /^[a-z0-9-]+$/

/** 섹션을 합치기 전 주소. 경력(Experience)은 About으로 옮겼고, 연락처(Contact)는 모든 화면 아래에 있어 About으로 보낸다 */
const LEGACY: Record<string, SectionId> = { experience: 'about', contact: 'about' }

/** 주소를 읽는다. 모르는 섹션이면 격자, 형식이 맞지 않는 프로젝트 주소면 목록으로 본다. */
export function parsePath(pathname: string): Route {
  const [raw = '', second = ''] = pathname.replace(/^\/+|\/+$/g, '').split('/')
  const first = LEGACY[raw] ?? raw
  if (!isSectionId(first)) return { section: null, project: null }
  const project = first === 'portfolio' && SLUG.test(second) ? second : null
  return { section: first, project }
}

export function pathFor(section: SectionId | null, project: string | null = null): string {
  if (!section) return '/'
  return section === 'portfolio' && project ? `/portfolio/${project}` : `/${section}`
}
