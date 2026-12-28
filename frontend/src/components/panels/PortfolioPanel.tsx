import { useEffect, useId, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { findProject, projectCode, projects, type CodeSample, type Project, type ProjectCase } from '../../data'
import { pathFor } from '../../lib/routes'
import { projectScreens } from '../../data/projectShots'
import { projectDemos, type ProjectDemo } from '../../data/projectDemos'
import { stackLogos } from '../../data/stackLogos'
import { CodeWindow } from '../CodeWindow'
import { Lead, PanelHeading, type PanelProps } from '../PanelParts'

type Props = PanelProps & {
  project: string | null
  onOpenProject: (slug: string | null) => void
}

/** 새 탭 열기 등 기본 동작은 그대로 두고, 일반 클릭만 화면 안에서 처리한다. */
const plainClick = (event: MouseEvent) =>
  !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)

export function PortfolioPanel({ project, onOpenProject, ...heading }: Props) {
  const cardLinks = useRef(new Map<string, HTMLAnchorElement>())
  const lastOpened = useRef<string | null>(project)

  // 상세에서 목록으로 돌아오면 방금 본 프로젝트 카드로 포커스를 돌려준다
  useLayoutEffect(() => {
    if (project) {
      lastOpened.current = project
      return
    }
    const slug = lastOpened.current
    lastOpened.current = null
    if (slug) cardLinks.current.get(slug)?.focus()
  }, [project])

  if (project) {
    const found = findProject(project)
    return found ? (
      <ProjectDetail project={found} onBack={() => onOpenProject(null)} heading={heading} />
    ) : (
      <>
        <PanelHeading {...heading}>없는 프로젝트예요</PanelHeading>
        <BackLink onBack={() => onOpenProject(null)} />
      </>
    )
  }

  return (
    <>
      <PanelHeading {...heading}>Portfolio</PanelHeading>
      <Lead>
        팀 프로젝트 3개와 개인 프로젝트 2개, 약 7년의 퍼블리싱 실무입니다. 직접 배포한 사이트의 시연 화면을 보고, 누르면 맡은 범위와 작업
        내용을 확인할 수 있습니다.
      </Lead>
      <ProjectShowcase
        linkRef={(slug, el) => {
          if (el) cardLinks.current.set(slug, el)
          else cardLinks.current.delete(slug)
        }}
        onOpen={(slug) => onOpenProject(slug)}
      />
    </>
  )
}

/** 아무것도 고르지 않을 때 다음 프로젝트로 넘어가기까지의 시간 */
const AUTO_MS = 9000

/** 큰 화면 탭 줄에 보여 줄 프로젝트 이름들 */
const TAB_TITLES = projects.map((p) => p.name)

/** 배포 주소가 있으면 미리보기 창 주소 줄에 보여 줄 도메인. 아직 배포 전('미정')이면 비워 두고 프로젝트 이름을 쓴다 */
const siteLabel = (project: Project) => {
  const link = project.links.find((l) => l.label === '배포 주소')
  return link?.href ? link.status : ''
}

/**
 * Portfolio 목록. 넓은 화면에서는 왼쪽에 프로젝트 이름 목록, 오른쪽에 고른 프로젝트의 시연 영상과 한 줄 소개를 둔다.
 * 이름에 마우스를 올리거나 키보드로 포커스하면 오른쪽이 그 프로젝트로 바뀌고 영상이 재생된다.
 * 이름(링크)이나 오른쪽 영상을 누르면 담당 범위와 작업 내용이 있는 상세로 간다. 팀·기간은 상세에서 보여 준다.
 * 좁은 화면에서는 오른쪽 큰 화면 대신 줄마다 작은 영상을 붙인다.
 */
function ProjectShowcase({
  linkRef,
  onOpen,
}: {
  linkRef: (slug: string, el: HTMLAnchorElement | null) => void
  onOpen: (slug: string) => void
}) {
  const [selected, setSelected] = useState(0)
  // 마우스를 올리거나 포커스가 들어오면 자동 넘김을 멈춘다
  const [paused, setPaused] = useState(false)
  // 넓은 화면이고 동작 줄이기 설정이 아닐 때만 자동으로 넘긴다
  const [auto, setAuto] = useState(false)
  const current = projects[selected]

  useEffect(() => {
    const wide = window.matchMedia?.('(min-width: 64rem)')
    const update = () => setAuto(!!wide?.matches && !prefersReducedMotion())
    update()
    wide?.addEventListener('change', update)
    return () => wide?.removeEventListener('change', update)
  }, [])

  const cycling = auto && !paused
  useEffect(() => {
    if (!cycling) return
    const timer = window.setTimeout(() => setSelected((i) => (i + 1) % projects.length), AUTO_MS)
    return () => window.clearTimeout(timer)
  }, [cycling, selected])

  return (
    <div
      className="mt-12 grid gap-10 lg:grid-cols-5 lg:gap-14 xl:grid-cols-3 xl:gap-12"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false)
      }}
    >
      <ol className="lg:col-span-2 xl:col-span-1">
        {projects.map((p, i) => (
          <ShowcaseItem
            key={p.name}
            project={p}
            index={i}
            active={i === selected}
            progress={cycling && i === selected}
            onSelect={() => setSelected(i)}
            linkRef={(el) => linkRef(p.slug, el)}
            onOpen={() => onOpen(p.slug)}
          />
        ))}
      </ol>
      <div className="hidden lg:col-span-3 lg:block xl:col-span-2">
        <div className="sticky top-24">
          <ShowcaseStage project={current} index={selected} onSelect={setSelected} onOpen={() => onOpen(current.slug)} />
        </div>
      </div>
    </div>
  )
}

/** 왼쪽 목록의 한 줄. 상세가 있으면 상세 링크다. 좁은 화면에서는 이름 위에 작은 시연 화면이 붙는다. */
function ShowcaseItem({
  project,
  index,
  active,
  progress,
  onSelect,
  linkRef,
  onOpen,
}: {
  project: Project
  index: number
  active: boolean
  /** 자동 넘김 중이면 다음 프로젝트까지 남은 시간을 진행선으로 보여 준다 */
  progress: boolean
  onSelect: () => void
  linkRef: (el: HTMLAnchorElement | null) => void
  onOpen: () => void
}) {
  // 좁은 화면의 작은 미리보기 재생 여부
  const [playing, setPlaying] = useState(false)
  const body = (
    <>
      <div className="mb-5 lg:hidden">
        <PreviewWindow project={project} playing={playing} />
      </div>
      <div className="flex items-baseline gap-4">
        <span className={`font-mono text-sm font-bold ${active ? 'text-accent' : 'text-subtle'}`}>
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="min-w-0 flex-1">
          <span
            className={`block text-2xl font-extrabold tracking-tight transition-colors duration-200 sm:text-3xl ${
              active ? 'text-ink' : 'text-ink lg:text-placeholder'
            }`}
          >
            {project.name}
          </span>
          <span className="mt-1.5 block text-base text-muted lg:hidden">{project.oneLine}</span>
        </span>
        {project.slug && (
          <span
            aria-hidden="true"
            className={`text-xl transition-[opacity,translate] duration-200 ${active ? 'lg:translate-x-0 lg:opacity-100' : 'lg:-translate-x-2 lg:opacity-0'}`}
          >
            →
          </span>
        )}
      </div>
    </>
  )
  const row = 'block py-5 sm:py-6 lg:pl-5'

  return (
    <li className="relative border-b border-line" onMouseEnter={onSelect}>
      {/* 넓은 화면: 고른 줄 왼쪽의 파란 막대 */}
      <span
        aria-hidden="true"
        className={`absolute inset-y-3 left-0 hidden w-1 rounded-full bg-accent transition-opacity duration-300 lg:block ${active ? 'opacity-100' : 'opacity-0'}`}
      />
      {progress && (
        <span aria-hidden="true" className="absolute inset-x-0 -bottom-px hidden h-0.5 overflow-hidden lg:block">
          <span className="block h-full origin-left animate-fill-x bg-accent" style={{ animationDuration: `${AUTO_MS}ms` }} />
        </span>
      )}
      {project.slug ? (
        <a
          ref={linkRef}
          href={pathFor('portfolio', project.slug)}
          onClick={(e) => {
            if (!plainClick(e)) return
            e.preventDefault()
            onOpen()
          }}
          onMouseEnter={() => setPlaying(true)}
          onMouseLeave={() => setPlaying(false)}
          onFocus={() => {
            onSelect()
            setPlaying(true)
          }}
          onBlur={() => setPlaying(false)}
          className={`${row} rounded-lg focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink`}
        >
          {body}
        </a>
      ) : (
        <div className={row}>{body}</div>
      )}
    </li>
  )
}

/**
 * 오른쪽 큰 화면. 고른 프로젝트의 시연 영상을 바로 재생하고, 아래에 한 줄 소개와 태그를 둔다.
 * 영상을 누르면 상세로 간다(같은 상세 링크는 왼쪽 이름에 있어 여기서는 버튼으로 둔다).
 */
function ShowcaseStage({
  project,
  index,
  onSelect,
  onOpen,
}: {
  project: Project
  index: number
  onSelect: (index: number) => void
  onOpen: () => void
}) {
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null)
  return (
    <div>
      <div
        className={`relative ${project.slug ? 'cursor-pointer' : ''}`}
        aria-hidden="true"
        onClick={project.slug ? onOpen : undefined}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          setCursor({ x: e.clientX - r.left, y: e.clientY - r.top })
        }}
        onMouseLeave={() => setCursor(null)}
      >
        <PreviewWindow project={project} playing tabs={TAB_TITLES} active={index} onSelectTab={onSelect} />
        {project.slug && cursor && (
          <span
            className="pointer-events-none absolute top-0 left-0 grid size-24 place-items-center rounded-full bg-ink/85 text-sm font-bold text-white shadow-lg"
            style={{ translate: `${cursor.x - 48}px ${cursor.y - 48}px` }}
          >
            상세 보기 →
          </span>
        )}
      </div>
      {/* 고른 프로젝트가 바뀔 때마다 아래 소개가 살짝 떠오르며 바뀐다 */}
      <div
        key={project.name}
        className="mt-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 transition-[opacity,translate] duration-300 starting:translate-y-1 starting:opacity-0"
      >
        <div className="min-w-0">
          <p className="text-lg leading-relaxed text-ink/80">{project.oneLine}</p>
          {project.tags.length > 0 && (
            <p className="mt-2 text-sm text-muted">
              <span className="sr-only">담당과 기술: </span>
              {project.tags.join(' · ')}
            </p>
          )}
        </div>
        {project.slug && (
          <button
            type="button"
            onClick={onOpen}
            className="group inline-flex shrink-0 items-center gap-3 rounded-full text-sm font-bold focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink"
          >
            {project.status}
            <span
              aria-hidden="true"
              className="grid size-11 place-items-center rounded-full ring-1 ring-ink transition-colors duration-300 group-hover:bg-ink group-hover:text-white"
            >
              →
            </span>
          </button>
        )}
      </div>
    </div>
  )
}

/** 줄 아이콘 하나(24px 격자). 브라우저 윗줄의 뒤로·앞으로·새로고침·자물쇠에 쓴다 */
function BarIcon({ d, className = 'size-4' }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={d} />
    </svg>
  )
}

/**
 * 크롬 같은 브라우저 윗줄. 위에는 탭 줄, 아래에는 이동 버튼과 배포 주소가 든 둥근 주소창.
 * tabs를 주면 프로젝트마다 탭을 두고 지금 프로젝트 탭을 활성화한다. 탭을 누르면 그 프로젝트로 바뀐다(마우스 전용 장식,
 * 키보드로는 왼쪽 목록에서 고른다).
 */
function BrowserBar({
  title,
  site,
  tabs,
  active = 0,
  onSelectTab,
}: {
  title: string
  site: string
  tabs?: string[]
  active?: number
  onSelectTab?: (index: number) => void
}) {
  const list = tabs ?? [title]
  const current = tabs ? active : 0
  return (
    <div className="bg-page">
      <div className="flex items-end gap-1 px-3 pt-2">
        <span className="flex gap-1.5 self-center pr-2">
          <span className="size-2.5 rounded-full bg-placeholder/60" />
          <span className="size-2.5 rounded-full bg-placeholder/60" />
          <span className="size-2.5 rounded-full bg-placeholder/60" />
        </span>
        {list.map((name, i) => {
          const on = i === current
          return (
            <span
              key={name}
              onClick={
                onSelectTab
                  ? (e) => {
                      // 영상 칸을 누르면 상세로 가므로, 탭을 누를 때는 프로젝트만 바꾼다
                      e.stopPropagation()
                      onSelectTab(i)
                    }
                  : undefined
              }
              // 지금 탭은 이름이 다 보이고, 나머지 탭이 남은 폭을 나눠 줄어든다
              className={`flex min-w-0 items-center gap-2 rounded-t-lg py-1.5 text-xs transition-colors duration-200 ${
                on ? 'max-w-48 flex-none bg-surface px-3 font-semibold text-ink' : 'max-w-36 flex-1 px-2.5 text-muted hover:bg-surface/60'
              } ${onSelectTab && !on ? 'cursor-pointer' : ''}`}
            >
              <span className={`size-2.5 shrink-0 rounded-full ${on ? 'bg-accent' : 'bg-placeholder'}`} />
              <span className="min-w-0 flex-1 truncate">{name}</span>
              {on && <BarIcon d="M6 6l12 12M18 6L6 18" className="size-3 shrink-0 text-subtle" />}
            </span>
          )
        })}
        <BarIcon d="M12 5v14M5 12h14" className="mb-1.5 ml-1 size-3.5 shrink-0 text-subtle" />
      </div>
      <div className="flex items-center gap-3 border-b border-line bg-surface px-3 py-1.5">
        <span className="hidden items-center gap-2.5 text-muted sm:flex">
          <BarIcon d="M15 18l-6-6 6-6" />
          <BarIcon d="M9 18l6-6-6-6" className="size-4 text-placeholder" />
          <BarIcon d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6" />
        </span>
        <span className="flex min-w-0 flex-1 items-center gap-2 rounded-full bg-page px-3 py-1 text-xs text-ink">
          <BarIcon d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z" className="size-3.5 shrink-0 text-muted" />
          <span className="min-w-0 truncate">{site || title}</span>
        </span>
      </div>
    </div>
  )
}

/** 브라우저 창 모양 틀 안의 시연 화면. 화면 캡처가 없는 프로젝트는 파란 칸에 실적을 크게 둔다. */
function PreviewWindow({
  project,
  playing,
  tabs,
  active,
  onSelectTab,
}: {
  project: Project
  playing: boolean
  tabs?: string[]
  active?: number
  onSelectTab?: (index: number) => void
}) {
  const hasScreens = (projectScreens[project.slug]?.length ?? 0) > 0
  const site = siteLabel(project)
  return (
    <div className="overflow-hidden rounded-2xl bg-surface shadow-sm ring-1 ring-line" aria-hidden="true">
      <BrowserBar title={project.name} site={site} tabs={tabs} active={active} onSelectTab={onSelectTab} />
      {/* 프로젝트가 바뀌면 화면만 새로 그리며 서서히 나타난다 */}
      <div key={project.name} className="aspect-video transition-opacity duration-300 starting:opacity-0">
        {hasScreens ? (
          <ScreenPlayer slug={project.slug} playing={playing} />
        ) : (
          <div className="flex size-full flex-col justify-end bg-accent p-8 text-white sm:p-10">
            <p className="text-sm font-bold text-white/80">{project.name}</p>
            <p className="mt-3 text-2xl leading-snug font-extrabold tracking-tight sm:text-3xl">{project.summary}</p>
          </div>
        )}
      </div>
    </div>
  )
}

/** 미리보기에서 화면 한 장을 보여 주는 시간 */
const PLAY_MS = 2200
/** 마우스를 올린 뒤 첫 장이 넘어가기까지의 시간 */
const FIRST_MS = 400

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)

/**
 * 마우스를 올리면 기능 시연 영상(data/projectDemos)을 처음부터 소리 없이 반복 재생한다.
 * 영상이 없는 프로젝트는 캡처를 차례로 넘기고, 멈추면 첫 화면으로 돌아간다.
 * '동작 줄이기' 설정이면 서서히 바뀌는 효과 없이 바로 바뀐다. 장식이라 화면 읽기 프로그램에는 숨긴다(부모가 aria-hidden).
 */
function ScreenPlayer({ slug, playing }: { slug: string; playing: boolean }) {
  const demo = projectDemos[slug]
  return demo ? <DemoVideo demo={demo} playing={playing} /> : <ScreenSlides slug={slug} playing={playing} />
}

/**
 * 기능 시연 영상. 평소에는 첫 화면에 멈춰 있고, 마우스를 올리면 처음부터 소리 없이 반복 재생한다.
 * 세로 영상은 가운데에 두고, 양옆은 같은 영상을 크게 흐리게 깔아 칸을 채운다.
 */
function DemoVideo({ demo, playing }: { demo: ProjectDemo; playing: boolean }) {
  const mainRef = useRef<HTMLVideoElement>(null)
  const backRef = useRef<HTMLVideoElement>(null)
  // 일부 브라우저도 멈춘 상태에서 첫 화면을 그리도록 시작 위치를 붙인다
  const src = `${demo.src}#t=0.001`

  useEffect(() => {
    for (const video of [mainRef.current, backRef.current]) {
      if (!video) continue
      if (playing) {
        video.currentTime = 0
        // 자동 재생이 막혀도 첫 화면이 그대로 보이므로 오류는 무시한다
        video.play().catch(() => {})
      } else {
        video.pause()
        video.currentTime = 0
      }
    }
  }, [playing])

  const common = { src, muted: true, loop: true, playsInline: true, preload: 'metadata' } as const

  if (!demo.portrait) {
    return <video ref={mainRef} {...common} className="size-full object-cover object-top" />
  }
  return (
    <div className="relative size-full overflow-hidden bg-ink">
      <video ref={backRef} {...common} className="absolute inset-0 size-full scale-125 object-cover opacity-70 blur-2xl" />
      <video ref={mainRef} {...common} className="relative mx-auto h-full w-auto shadow-2xl" />
    </div>
  )
}

/** 시연 영상이 없는 프로젝트: 캡처를 차례로 넘기고, 멈추면 첫 화면으로 돌아간다. */
function ScreenSlides({ slug, playing }: { slug: string; playing: boolean }) {
  const screens = (projectScreens[slug] ?? []).filter((s) => s.preview !== false)
  const [active, setActive] = useState(0)
  const motion = playing && screens.length > 1

  useEffect(() => {
    if (!motion) return
    const next = () => setActive((i) => (i + 1) % screens.length)
    // 올리자마자 반응이 보이도록 첫 장은 짧게 넘기고, 이후는 PLAY_MS마다
    let timer = window.setTimeout(function tick() {
      next()
      timer = window.setTimeout(tick, PLAY_MS)
    }, FIRST_MS)
    return () => {
      window.clearTimeout(timer)
      setActive(0)
    }
  }, [motion, screens.length])

  const fade = prefersReducedMotion() ? '' : 'transition-opacity duration-500 ease-out'

  return (
    <div className="relative size-full">
      {screens.map((screen, i) => (
        <img
          key={screen.src}
          src={screen.src}
          width={screen.width}
          height={screen.height}
          alt=""
          loading="lazy"
          style={screen.zoom ? { scale: String(screen.zoom) } : undefined}
          className={`absolute inset-0 size-full origin-top object-cover object-top ${fade} ${
            i === active ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}
    </div>
  )
}

function BackLink({ onBack }: { onBack: () => void }) {
  return (
    <a
      href={pathFor('portfolio')}
      onClick={(e) => {
        if (!plainClick(e)) return
        e.preventDefault()
        onBack()
      }}
      className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-ink underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
    >
      <span aria-hidden="true">←</span> 프로젝트 목록
    </a>
  )
}

function ProjectDetail({ project, onBack, heading }: { project: Project; onBack: () => void; heading: PanelProps }) {
  const github = project.links.find((link) => link.label === 'GitHub')
  const site = project.links.find((link) => link.label === '배포 주소' && link.href)
  // 동작 줄이기 설정이면 첫 화면 시연 영상을 멈춘 첫 장면으로 둔다
  const [playing] = useState(() => !prefersReducedMotion())
  return (
    <article>
      <BackLink onBack={onBack} />
      {/* 첫 화면: 왼쪽에 이름·소개·링크·기술, 오른쪽에 목록과 같은 시연 화면 */}
      <div className="mt-8 grid gap-10 lg:grid-cols-5 lg:items-center lg:gap-12">
        <div className="lg:col-span-2">
          <p className="text-sm text-muted">
            {project.meta}
            {project.period && ` · ${project.period}`}
          </p>
          <div className="mt-2">
            <PanelHeading {...heading}>{project.name}</PanelHeading>
          </div>
          <p className="mt-5 text-lg leading-relaxed text-ink">{project.description}</p>
          {/* 코드나 사이트를 바로 볼 수 있게 링크를 제목 아래에 둔다 */}
          {(github?.href || site?.href) && (
            <div className="mt-6 flex flex-wrap gap-2">
              {github?.href && <ExternalLinkButton href={github.href} label={github.label} detail={github.status} />}
              {site?.href && <ExternalLinkButton href={site.href} label={site.label} detail={site.status} />}
            </div>
          )}
          <ChipList label="사용 기술" items={project.stack} />
        </div>
        <div className="lg:col-span-3">
          <PreviewWindow project={project} playing={playing} />
        </div>
      </div>

      {/* 아래 본문: 섹션마다 왼쪽에 번호와 제목, 오른쪽에 내용을 둔다. 내용이 없는 섹션은 빼고 번호를 이어 붙인다 */}
      {[
        {
          title: '담당 범위',
          body: (
            <>
              <h3 className="mb-3 text-sm font-bold text-ink">내 담당</h3>
              <PointList items={project.mine} codes={projectCode[project.slug]} />
              {/* 따로 섹션을 두던 '한 일'을 담당 범위 안에 작은 목록으로 둔다 */}
              {project.others.length > 0 && (
                <>
                  <h3 className="mt-8 mb-3 text-sm font-bold text-ink">{project.cases.length > 0 ? '그 밖에 한 일' : '한 일'}</h3>
                  <ul className="grid gap-2.5 border-t border-line pt-4">
                    {project.others.map((item) => {
                      const [head, rest] = splitPoint(item)
                      return (
                        <li key={item} className="flex gap-3 leading-relaxed">
                          <span aria-hidden="true" className="mt-2.5 size-1 flex-none rounded-full bg-muted" />
                          <span>
                            <span className="text-ink">{head}</span>
                            {rest && <span className="text-muted"> · {rest}</span>}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                </>
              )}
              {project.team.length > 0 && (
                <div className="mt-6 rounded-2xl bg-page p-5">
                  <h3 className="text-sm font-bold text-muted">팀원 담당</h3>
                  <ul className="mt-2 grid gap-1 text-muted">
                    {project.team.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ),
        },
        project.cases.length > 0 && {
          title: '해결한 문제',
          body: (
            <ol className="grid gap-3">
              {project.cases.map((c, i) => (
                <li key={c.title}>
                  <CaseCard item={c} index={i} />
                </li>
              ))}
            </ol>
          ),
        },
      ]
        .filter((section) => section !== false)
        .map((section, i) => (
          <DetailSection key={section.title} index={i} title={section.title}>
            {section.body}
          </DetailSection>
        ))}

      {/* 맨 아래 안내 문구. GitHub·배포 주소 링크는 첫 화면 제목 아래에 있어 여기서는 반복하지 않는다 */}
      {project.note && (
        <div className="mt-16 border-t border-line pt-8 lg:grid lg:grid-cols-4 lg:gap-12">
          <p className="text-sm text-muted lg:col-span-3 lg:col-start-2">{project.note}</p>
        </div>
      )}
    </article>
  )
}

/** 새 탭에서 열리는 흰 알약 링크 버튼 */
function ExternalLinkButton({ href, label, detail }: { href: string; label: string; detail: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="group inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-bold text-white transition duration-200 ease-snap hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink/20 active:translate-y-0 active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
    >
      {label}
      <span className="font-medium text-white/70">{detail}</span>
      <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
        ↗
      </span>
      <span className="sr-only">(새 탭에서 열림)</span>
    </a>
  )
}

/** 상세 본문 섹션. 넓은 화면에서는 왼쪽에 번호와 제목을 붙여 두고 오른쪽에 내용을 둔다 */
function DetailSection({ index, title, children }: { index: number; title: string; children: ReactNode }) {
  return (
    <section className="mt-16 border-t border-line pt-8 lg:grid lg:grid-cols-4 lg:gap-12">
      <div className="mb-6 lg:mb-0">
        <div className="lg:sticky lg:top-24">
          <p className="font-mono text-sm font-bold text-accent">{String(index + 1).padStart(2, '0')}</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight">{title}</h2>
        </div>
      </div>
      <div className="lg:col-span-3">{children}</div>
    </section>
  )
}

/**
 * "핵심: 설명" 또는 "핵심 (설명)" 꼴의 항목을 핵심과 설명으로 나눈다. 나눌 곳이 없으면 설명은 빈 문자열.
 * 예: "알림 배지: 화면이 보일 때만…" → ["알림 배지", "화면이 보일 때만…"]
 */
function splitPoint(item: string): [string, string] {
  const colon = item.indexOf(': ')
  if (colon > 0 && colon <= 30) return [item.slice(0, colon), item.slice(colon + 2)]
  const paren = item.match(/^(.{2,30}?) \((.+)\)$/)
  if (paren) return [paren[1], paren[2]]
  return [item, '']
}

/** 내 담당 목록. 줄마다 파란 점을 두고, 핵심과 설명이 나뉘면 설명을 흐리게 붙인다 */
/**
 * 내 담당 목록. 코드가 있는 항목은 오른쪽 '코드' 버튼으로 그 아래에 코드 창을 펼친다.
 * 코드를 볼 수 있다는 걸 알리려고 코드가 있는 첫 항목은 처음부터 펼쳐 둔다.
 */
function PointList({ items, codes = {} }: { items: string[]; codes?: Record<string, CodeSample> }) {
  const baseId = useId()
  const [open, setOpen] = useState(() => new Set(items.filter((item) => codes[item]).slice(0, 1)))
  const toggle = (item: string) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (!next.delete(item)) next.add(item)
      return next
    })
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((item, i) => {
        const [head, rest] = splitPoint(item)
        const code = codes[item]
        const shown = Boolean(code && open.has(item))
        const panelId = `${baseId}-code-${i}`
        return (
          <li key={item} className="py-4">
            <div className="flex items-start gap-4">
              <span aria-hidden="true" className="mt-2.5 size-1.5 flex-none rounded-full bg-accent" />
              <span className="min-w-0 flex-1 leading-relaxed">
                <span className="font-bold text-ink">{head}</span>
                {rest && <span className="mt-1 block text-muted">{rest}</span>}
              </span>
              {code && (
                <button
                  type="button"
                  aria-expanded={shown}
                  aria-controls={panelId}
                  onClick={() => toggle(item)}
                  className={`inline-flex flex-none cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition duration-200 ease-snap active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                    shown ? 'bg-ink text-white' : 'bg-surface text-ink ring-1 ring-line hover:ring-ink/30'
                  }`}
                >
                  <span aria-hidden="true" className="font-mono">
                    {'</>'}
                  </span>
                  {shown ? '접기' : '코드'}
                  <span className="sr-only"> ({head})</span>
                </button>
              )}
            </div>
            {code && shown && (
              <div id={panelId} className="animate-fade-up sm:pl-5.5">
                <CodeWindow sample={code} className="mt-4" />
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

function ChipList({ label, items }: { label: string; items: string[] }) {
  return (
    <ul className="mt-6 flex flex-wrap gap-1.5" aria-label={label}>
      {items.map((item) => (
        <li key={item} className="flex items-center gap-1.5 rounded-full bg-page px-3 py-1.5 text-sm">
          {/* 기술 이름이 글자로 함께 있으니 로고는 꾸밈으로 둔다 */}
          {stackLogos[item] && <img src={stackLogos[item]} alt="" className="size-4 flex-none" />}
          {item}
        </li>
      ))}
    </ul>
  )
}

/**
 * 해결한 문제 하나. 접힌 상태에서는 번호·분야·제목만 보이고, 펼치면 문제 → 원인 → 해결을 나란히 보여 준다.
 * 결과가 있으면 그 아래에 강조해 둔다. 첫 번째 문제는 펼친 채로 시작한다.
 */
function CaseCard({ item, index }: { item: ProjectCase; index: number }) {
  const steps = (
    [
      ['문제', item.problem],
      ['원인', item.cause],
      ['해결', item.solution],
    ] as [string, string | undefined][]
  ).filter((step): step is [string, string] => Boolean(step[1]))
  const cols = steps.length >= 3 ? 'lg:grid-cols-3' : steps.length === 2 ? 'lg:grid-cols-2' : ''
  return (
    <details open={index === 0} className="group rounded-2xl ring-1 ring-line transition-colors open:bg-surface open:shadow-sm">
      <summary className="flex cursor-pointer list-none items-center gap-4 rounded-2xl p-5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink sm:p-6 [&::-webkit-details-marker]:hidden">
        <span className="font-mono text-sm font-bold text-accent">{String(index + 1).padStart(2, '0')}</span>
        <span className="min-w-0 flex-1">
          <span className="text-xs font-bold text-muted">{item.area}</span>
          <span className="mt-0.5 block text-lg font-bold text-ink">{item.title}</span>
        </span>
        <span
          aria-hidden="true"
          className="grid size-9 flex-none place-items-center rounded-full text-xl ring-1 ring-line transition-transform duration-200 group-open:rotate-45"
        >
          +
        </span>
      </summary>
      <div className="px-5 pb-6 sm:px-6">
        <ol className={`grid gap-3 ${cols}`}>
          {steps.map(([term, desc], i) => (
            <li key={term} className="rounded-xl bg-page p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-ink">
                {steps.length > 1 && <span className="grid size-6 place-items-center rounded-full bg-ink text-xs text-white">{i + 1}</span>}
                {term}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink/80">{desc}</p>
            </li>
          ))}
        </ol>
        {item.result && (
          <p className="mt-3 rounded-xl bg-accent p-4 text-sm font-bold text-white">
            <span className="mr-2 text-white/80">결과</span>
            {item.result}
          </p>
        )}
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="키워드">
          {item.keywords.map((k) => (
            <li key={k} className="rounded-full px-2.5 py-1 text-xs text-muted ring-1 ring-line">
              {k}
            </li>
          ))}
        </ul>
      </div>
    </details>
  )
}
