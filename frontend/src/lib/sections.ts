import type { SectionId } from './routes'

/**
 * 타일과 펼친 화면의 색 톤. A 톤 안의 임시안이다(docs/decisions.md D-03 남은 결정).
 * Tailwind가 클래스를 찾을 수 있게 클래스 이름은 문자열 그대로 적는다.
 */
export type Tone = 'light' | 'accent' | 'ink'

export const TONE: Record<Tone, { surface: string; text: string; sub: string; line: string }> = {
  light: { surface: 'bg-surface', text: 'text-ink', sub: 'text-muted', line: 'border-line' },
  accent: { surface: 'bg-accent', text: 'text-white', sub: 'text-white/80', line: 'border-white/25' },
  ink: { surface: 'bg-ink', text: 'text-white', sub: 'text-white/70', line: 'border-white/20' },
}

export type SectionMeta = {
  title: string
  sub: string
  tone: Tone
  /** 펼친 화면만 타일과 다른 톤을 쓸 때 */
  panelTone?: Tone
  /** 타일 링크의 접근 가능한 이름 */
  label: string
}

export const SECTIONS: Record<SectionId, SectionMeta> = {
  intro: { title: '소개', sub: '키워드로 저를 바꿔 보세요', tone: 'light', label: '소개 열기: 키워드로 보는 오기석' },
  about: { title: 'About', sub: '퍼블리싱에서 화면 뒤까지', tone: 'accent', label: 'About 열기: 퍼블리싱에서 화면 뒤까지' },
  skills: { title: 'Skills', sub: '화면부터 서버까지', tone: 'light', label: 'Skills 열기: 화면부터 서버까지 다루는 기술' },
  experience: { title: 'Experience', sub: '약 7년의 실무', tone: 'light', label: 'Experience 열기: 약 7년의 실무' },
  portfolio: { title: 'Portfolio', sub: '팀·개인 프로젝트와 실무', tone: 'ink', panelTone: 'light', label: 'Portfolio 열기: 팀·개인 프로젝트와 실무' },
  contact: { title: 'Contact', sub: '이메일 · GitHub · 이력서', tone: 'light', label: 'Contact 열기: 이메일, GitHub, 이력서' },
}
