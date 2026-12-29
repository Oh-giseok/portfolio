import type { SectionId } from './routes'

/**
 * 타일과 펼친 화면의 색 톤. A 톤 안의 임시안이다(docs/decisions.md D-03 남은 결정).
 * Tailwind가 클래스를 찾을 수 있게 클래스 이름은 문자열 그대로 적는다.
 */
export type Tone = 'light' | 'accent' | 'ink' | 'sky'

export const TONE: Record<Tone, { surface: string; text: string; sub: string; line: string }> = {
  light: { surface: 'bg-surface', text: 'text-ink', sub: 'text-muted', line: 'border-line' },
  accent: { surface: 'bg-accent', text: 'text-white', sub: 'text-white/80', line: 'border-white/25' },
  ink: { surface: 'bg-ink', text: 'text-white', sub: 'text-white/70', line: 'border-white/20' },
  // 첫 화면과 같은 하늘 + 종이 질감 배경. 흰 카드가 떠 보인다
  sky: { surface: 'bg-canvas', text: 'text-ink', sub: 'text-muted', line: 'border-line' },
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
  intro: { title: '소개', sub: '키워드로 저를 바꿔 보세요', tone: 'accent', label: '소개 열기: 키워드로 보는 오기석' },
  about: { title: 'About', sub: '약 7년의 실무와 걸어온 길', tone: 'light', panelTone: 'accent', label: 'About 열기: 약 7년의 실무와 걸어온 길' },
  skills: { title: 'Skills', sub: '화면부터 서버까지', tone: 'light', label: 'Skills 열기: 화면부터 서버까지 다루는 기술' },
  portfolio: {
    title: 'Portfolio',
    sub: '직접 배포한 프로젝트와 약 7년의 실무',
    tone: 'light',
    panelTone: 'sky',
    label: 'Portfolio 열기: 직접 배포한 프로젝트와 약 7년의 실무',
  },
}

/** Portfolio 타일에서 차례로 보여 줄 프로젝트(slug). 첫 장은 퍼블리싱 실무로 둔다(sections.test.ts에서 확인) */
export const PORTFOLIO_DECK = ['publishing', 'story', 'gem', 'eatlicious', 'eatlog']
