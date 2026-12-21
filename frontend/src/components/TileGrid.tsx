import type { MouseEvent, ReactNode } from 'react'
import { experience, profile, projects, skills } from '../data'
import { pathFor, SECTION_IDS, type SectionId } from '../lib/routes'
import { SECTIONS, TONE } from '../lib/sections'

type Props = {
  hidden: boolean
  onOpen: (section: SectionId) => void
  /** 확장 전환에 쓰는 타일 배경 층 */
  surfaceRef: (section: SectionId, el: HTMLElement | null) => void
  /** 닫은 뒤 포커스를 돌려줄 타일 링크 */
  linkRef: (section: SectionId, el: HTMLAnchorElement | null) => void
}

export function TileGrid({ hidden, onOpen, surfaceRef, linkRef }: Props) {
  return (
    <div
      hidden={hidden}
      className="grid min-h-screen auto-rows-[minmax(13.75rem,auto)] grid-cols-1 gap-4 p-4 pb-32 sm:auto-rows-[minmax(16rem,1fr)] sm:grid-cols-2 lg:auto-rows-[minmax(18.75rem,1fr)] lg:grid-cols-3 lg:gap-5 lg:p-5 lg:pb-32"
    >
      {SECTION_IDS.map((id) => (
        <Tile key={id} section={id} onOpen={onOpen} surfaceRef={surfaceRef} linkRef={linkRef} />
      ))}
    </div>
  )
}

function Tile({ section, onOpen, surfaceRef, linkRef }: Omit<Props, 'hidden'> & { section: SectionId }) {
  const meta = SECTIONS[section]
  const tone = TONE[meta.tone]

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // 새 탭 열기 등 기본 동작은 그대로 둔다
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    onOpen(section)
  }

  return (
    <a
      ref={(el) => linkRef(section, el)}
      href={pathFor(section)}
      onClick={handleClick}
      aria-label={meta.label}
      className={`group relative isolate flex flex-col rounded-3xl p-6 no-underline transition-transform duration-250 ease-snap hover:-translate-y-1 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink lg:p-8 ${tone.text}`}
    >
      {/* 확장 전환에서 커지는 것은 이 배경 층뿐이다. 글자는 늘어나지 않고 사라진다. */}
      <span
        ref={(el) => surfaceRef(section, el)}
        aria-hidden="true"
        className={`absolute inset-0 -z-10 rounded-3xl ${tone.surface} ${meta.tone === 'light' ? 'ring-1 ring-line' : ''}`}
      />

      {section === 'intro' ? (
        <IntroTile sub={tone.sub} line={tone.line} hint={meta.sub} />
      ) : (
        <>
          <div className="flex flex-1 items-center justify-center py-4" aria-hidden="true">
            <Preview section={section} />
          </div>
          <TileFoot line={tone.line}>
            <span className="text-2xl font-extrabold tracking-tight lg:text-3xl">{meta.title}</span>
            <span className={`text-sm ${tone.sub}`}>{meta.sub}</span>
          </TileFoot>
        </>
      )}
    </a>
  )
}

function TileFoot({ line, children }: { line: string; children: ReactNode }) {
  return <div className={`flex items-baseline justify-between gap-3 border-t pt-3.5 ${line}`}>{children}</div>
}

function IntroTile({ sub, line, hint }: { sub: string; line: string; hint: string }) {
  return (
    <>
      <div>
        <p className="text-sm font-bold tracking-widest">{profile.nameEn}</p>
        <p className={`mt-0.5 text-xs ${sub}`}>{profile.role}</p>
      </div>
      <div className="flex flex-1 items-center justify-center py-4">
        <p className="text-center text-2xl leading-snug font-bold tracking-tight lg:text-3xl">
          {profile.intro.before}
          <br />
          <span className="text-accent">{profile.intro.highlight}</span> {profile.intro.after}
        </p>
      </div>
      <TileFoot line={line}>
        <span className={`text-sm ${sub}`}>{hint}</span>
        <span aria-hidden="true">→</span>
      </TileFoot>
    </>
  )
}

const CHIP_TILT = ['-rotate-4', 'rotate-3', '-rotate-2', 'rotate-5', '-rotate-3', 'rotate-2']

function Preview({ section }: { section: Exclude<SectionId, 'intro'> }) {
  switch (section) {
    case 'about':
      return (
        <ol className="flex flex-wrap justify-center gap-1.5 text-sm font-semibold">
          {profile.about.flowShort.map((step, i) => (
            <li key={step} className="rounded-full bg-white/15 px-2.5 py-1.5">
              {i > 0 && <span className="mr-1.5 opacity-70">→</span>}
              {step}
            </li>
          ))}
        </ol>
      )
    case 'skills':
      return (
        <ul className="flex max-w-80 flex-wrap justify-center gap-2">
          {skills.preview.map((skill, i) => (
            <li key={skill} className={`rounded-full bg-page px-3.5 py-2 text-sm font-bold ${CHIP_TILT[i % CHIP_TILT.length]}`}>
              {skill}
            </li>
          ))}
        </ul>
      )
    case 'experience':
      return (
        <ol className="grid w-full max-w-80 gap-2.5">
          {experience.map((job) => (
            <li key={job.short} className="grid grid-cols-[0.75rem_1fr_auto] items-center gap-2.5 text-sm font-semibold">
              <span className="size-2.5 rounded-full bg-accent" />
              {job.short}
              <span className="font-medium text-muted">{job.period}</span>
            </li>
          ))}
        </ol>
      )
    case 'portfolio': {
      const names = projects.slice(0, 3).map((p) => p.name).reverse()
      const layers = ['-translate-x-7 translate-y-2.5 -rotate-8 bg-white/10', '-translate-y-1 rotate-2 bg-white/15', 'translate-x-7 -translate-y-4 rotate-9 bg-surface text-ink']
      return (
        <div className="relative h-32 w-48">
          {names.map((name, i) => (
            <span key={name} className={`absolute inset-0 flex items-end rounded-xl p-3 text-sm font-extrabold ring-1 ring-white/15 ${layers[i]}`}>
              {name}
            </span>
          ))}
        </div>
      )
    }
    case 'contact':
      return (
        <p className="text-center text-2xl leading-snug font-extrabold tracking-tight">
          함께 만들
          <br />
          화면이 있다면
        </p>
      )
  }
}
