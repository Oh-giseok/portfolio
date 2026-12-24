import type { Ref } from 'react'
import type { SectionId } from '../lib/routes'
import { SECTIONS, TONE } from '../lib/sections'
import { AboutPanel } from './panels/AboutPanel'
import { ContactPanel } from './panels/ContactPanel'
import { ExperiencePanel } from './panels/ExperiencePanel'
import { IntroPanel } from './panels/IntroPanel'
import { PortfolioPanel } from './panels/PortfolioPanel'
import { SkillsPanel } from './panels/SkillsPanel'

type Props = {
  section: SectionId
  /** portfolio 섹션에서 열려 있는 프로젝트 상세 */
  project: string | null
  onOpenProject: (slug: string | null) => void
  onClose: () => void
  /** 확장 전환의 도착점이 되는 화면 전체 배경 */
  surfaceRef: Ref<HTMLDivElement>
  /** 열린 뒤 포커스를 옮길 제목 */
  headingRef: Ref<HTMLHeadingElement>
}

export function SectionPanel({ section, project, onOpenProject, onClose, surfaceRef, headingRef }: Props) {
  const meta = SECTIONS[section]
  const tone = TONE[meta.panelTone ?? meta.tone]
  const isIntro = section === 'intro'
  // Portfolio 목록은 시연 화면을 크게 보여 주려고 다른 섹션보다 넓게 쓴다(상세는 다른 섹션과 같은 폭)
  const width = section === 'portfolio' && !project ? 'max-w-7xl' : 'max-w-5xl'

  return (
    <section aria-labelledby={`heading-${section}`} className={`relative min-h-screen ${tone.text}`}>
      <div ref={surfaceRef} aria-hidden="true" className={`fixed inset-0 ${isIntro ? 'bg-canvas' : tone.surface}`} />

      <button
        type="button"
        onClick={onClose}
        className="group fixed top-4 right-4 z-20 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-surface/90 px-4 py-2.5 text-sm font-bold text-ink shadow-lg shadow-ink/10 ring-1 ring-line transition duration-200 ease-snap hover:-translate-y-0.5 hover:bg-surface hover:shadow-xl hover:shadow-ink/15 hover:ring-accent/40 active:translate-y-0 active:scale-95 active:shadow-md focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
      >
        <span aria-hidden="true" className="transition-transform duration-200 ease-snap group-hover:-translate-x-1">
          ←
        </span>{' '}
        목록으로
      </button>

      <div className={`relative animate-content-in ${isIntro ? '' : `mx-auto ${width} px-5 pt-20 pb-32 sm:px-10 lg:pt-28`}`}>
        <PanelBody section={section} project={project} onOpenProject={onOpenProject} headingRef={headingRef} />
      </div>
    </section>
  )
}

type BodyProps = Pick<Props, 'section' | 'project' | 'onOpenProject' | 'headingRef'>

function PanelBody({ section, project, onOpenProject, headingRef }: BodyProps) {
  const props = { headingId: `heading-${section}`, headingRef }
  switch (section) {
    case 'intro':
      return <IntroPanel {...props} />
    case 'about':
      return <AboutPanel {...props} />
    case 'skills':
      return <SkillsPanel {...props} />
    case 'experience':
      return <ExperiencePanel {...props} />
    case 'portfolio':
      return <PortfolioPanel {...props} project={project} onOpenProject={onOpenProject} />
    case 'contact':
      return <ContactPanel {...props} />
  }
}
