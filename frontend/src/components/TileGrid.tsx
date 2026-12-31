import { useEffect, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { keywords, profile, projects, skills } from '../data'
import { projectScreens } from '../data/projectShots'
import { pathFor, SECTION_IDS, type SectionId } from '../lib/routes'
import { SECTIONS, TONE, PORTFOLIO_DECK } from '../lib/sections'

type Props = {
  hidden: boolean
  onOpen: (section: SectionId) => void
  /** 확장 전환에 쓰는 타일 배경 층 */
  surfaceRef: (section: SectionId, el: HTMLElement | null) => void
  /** 닫은 뒤 포커스를 돌려줄 타일 링크 */
  linkRef: (section: SectionId, el: HTMLAnchorElement | null) => void
}

const SHOWCASE_MS = 3000

/** 크게(두 칸) 보여 줄 타일. 첫인상(Intro)과 실제 작업(Projects)을 부각한다 (D-06) */
const WIDE: SectionId[] = ['intro', 'projects']

/**
 * 메인 격자. 넓은 화면은 3열 2줄로 [Intro Intro About] / [Skills Projects Projects],
 * 2열 화면은 [Intro] / [About Skills] / [Projects]가 된다. 연락처는 오른쪽 아래 Contact 버튼으로 연다.
 * 3열(lg)에서는 격자가 첫 화면에 꼭 맞아 스크롤이 생기지 않게 아래 여백을 두지 않는다.
 * 1·2열은 타일이 여러 줄이라 스크롤하므로, 오른쪽 아래에 떠 있는 Contact·챗봇 버튼이 마지막 타일을 가리지 않게 아래 여백(pb-32)을 둔다.
 */
export function TileGrid({ hidden, onOpen, surfaceRef, linkRef }: Props) {
  return (
    <div hidden={hidden} className="p-4 pb-32 lg:p-5">
      <div className="grid min-h-[calc(100vh-2rem)] auto-rows-[minmax(13.75rem,auto)] grid-cols-1 gap-4 sm:auto-rows-[minmax(16rem,1fr)] sm:grid-flow-dense sm:grid-cols-2 lg:min-h-[calc(100vh-2.5rem)] lg:auto-rows-[minmax(18.75rem,1fr)] short:auto-rows-fr lg:grid-cols-3 lg:gap-5">
        {SECTION_IDS.map((id) => (
          <Tile key={id} section={id} onOpen={onOpen} surfaceRef={surfaceRef} linkRef={linkRef} />
        ))}
      </div>
    </div>
  )
}

function Tile({ section, onOpen, surfaceRef, linkRef }: Omit<Props, 'hidden'> & { section: SectionId }) {
  const meta = SECTIONS[section]
  const tone = TONE[meta.tone]
  // 파랑·먹색처럼 진한 배경이면 안쪽 그림을 흰색 계열로 그린다
  const dark = meta.tone === 'accent' || meta.tone === 'ink'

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
      className={`group relative isolate flex flex-col rounded-3xl p-6 no-underline transition-transform duration-250 ease-snap hover:-translate-y-1 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink lg:p-8 short:p-6 ${WIDE.includes(section) ? 'sm:col-span-2' : ''} ${tone.text}`}
    >
      {/* 확장 전환에서 커지는 것은 이 배경 층뿐이다. 글자는 늘어나지 않고 사라진다. */}
      <span
        ref={(el) => surfaceRef(section, el)}
        aria-hidden="true"
        className={`absolute inset-0 -z-10 rounded-3xl ${tone.surface} ${meta.tone === 'light' ? 'ring-1 ring-line' : ''}`}
      />

      {section === 'intro' ? (
        <IntroTile
          sub={tone.sub}
          line={tone.line}
          hint={meta.sub}
          highlight={meta.tone === 'light' ? 'text-accent' : 'text-white underline decoration-white/50 decoration-4 underline-offset-8'}
        />
      ) : section === 'projects' ? (
        <ProjectsTile title={meta.title} sub={meta.sub} subTone={tone.sub} line={tone.line} dark={dark} />
      ) : (
        <>
          <div className="flex flex-1 items-center justify-center py-4 short:py-1" aria-hidden="true">
            <Preview section={section} dark={dark} />
          </div>
          <TileFoot line={tone.line}>
            <span className="text-2xl font-extrabold tracking-tight lg:text-3xl short:text-2xl">{meta.title}</span>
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

function IntroTile({ sub, line, hint, highlight }: { sub: string; line: string; hint: string; highlight: string }) {
  return (
    <>
      <div>
        <p className="text-sm font-bold tracking-widest">{profile.nameEn}</p>
        <p className={`mt-0.5 text-xs ${sub}`}>{profile.role}</p>
      </div>
      <div className="@container flex flex-1 items-center justify-center py-4 short:py-1">
        <IntroHeadline highlight={highlight} />
      </div>
      <TileFoot line={line}>
        <span className={`text-sm ${sub}`}>{hint}</span>
        <span aria-hidden="true">→</span>
      </TileFoot>
    </>
  )
}

/** 소개 타일에서 '프론트엔드' 자리에 차례로 보여 줄 단어 (소개 화면의 키워드와 같은 데이터) */
const ROTATING = [
  profile.intro.highlight,
  ...['publishing', 'fullstack', 'ai-tools', 'metric'].flatMap((id) => keywords.find((k) => k.id === id)?.label ?? []),
]
const ROTATE_MS = 2500
const OUT_MS = 450

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * "7년 동안 화면을 만들어 온 / [프론트엔드] 개발자"
 * 첫 줄은 처음 한 번만 단어가 하나씩 떠오르고 그 뒤로는 고정이다.
 * 강조 단어가 바뀔 때마다 둘째 줄([단어] 개발자)만 흐려지며 사라졌다가 단어가 하나씩 다시 떠오른다.
 * 둘째 줄을 통째로 다시 그리기 때문에 단어 길이가 달라도 중간에 자리가 밀리는 모습이 보이지 않는다.
 * 바뀌는 단어와 '개발자'는 한 줄에 두고, 글자 크기는 타일 너비(cqi)에 맞춰 줄어든다.
 * 타일 링크에 aria-label이 있어 화면 읽기 프로그램에는 바뀌는 글자를 읽히지 않는다.
 */
/** highlight: 바뀌는 단어의 색. 타일 배경(흰색·파랑)에 따라 달라진다 */
function IntroHeadline({ highlight }: { highlight: string }) {
  const [index, setIndex] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [rotated, setRotated] = useState(false)

  useEffect(() => {
    if (prefersReducedMotion()) return
    let swap = 0
    const timer = window.setInterval(() => {
      if (document.hidden) return
      setLeaving(true)
      swap = window.setTimeout(() => {
        setRotated(true)
        setIndex((i) => (i + 1) % ROTATING.length)
        setLeaving(false)
      }, OUT_MS)
    }, ROTATE_MS)
    return () => {
      window.clearInterval(timer)
      window.clearTimeout(swap)
    }
  }, [])

  const words = profile.intro.before.split(' ')
  const delay = (i: number) => ({ animationDelay: `${80 + i * 70}ms` }) as CSSProperties
  // 처음에는 첫 줄 뒤에 이어서, 바뀔 때는 바로 떠오른다
  const lineDelay = (i: number) => delay(!rotated ? words.length + i : i)

  return (
    <p className="text-center text-[min(3.25rem,7cqi)] leading-snug font-bold tracking-tight">
      {words.map((word, i) => (
        <span key={i}>
          <span className="inline-block animate-word-in" style={delay(i)}>
            {word}
          </span>{' '}
        </span>
      ))}
      <br />
      <span key={index} className={`inline-block whitespace-nowrap ${leaving ? 'animate-headline-out' : ''}`}>
        <span className={`inline-block animate-word-in ${highlight}`} style={lineDelay(0)}>
          {ROTATING[index]}
        </span>{' '}
        <span className="inline-block animate-word-in" style={lineDelay(1)}>
          {profile.intro.after}
        </span>
      </span>
    </p>
  )
}

const STEP_MS = 2500

/**
 * 새 화면은 위에서 내려와 이전 화면을 덮는다. 이전 화면은 그 아래 그대로 두고,
 * 나머지는 전환 없이 창 위쪽 밖에서 기다린다.
 */
function slideClass(i: number, active: number, count: number) {
  if (i === active) return 'z-10 translate-y-0 shadow-xl shadow-black/40 transition-transform duration-700 ease-out'
  if (i === (active - 1 + count) % count) return 'translate-y-0'
  return '-translate-y-full'
}

/**
 * Projects 타일(두 칸). 큰 브라우저 창 하나에 프로젝트 화면을 차례로 보여 주고, 이름 목록으로 지금 보이는 프로젝트를 표시한다.
 * 넓은 화면은 왼쪽에 이름 목록과 제목, 오른쪽에 창을 두는 가로 배치이고, 좁은 화면은 창 → 이름 줄 → 제목 순으로 쌓는다.
 */
function ProjectsTile({
  title,
  sub,
  subTone,
  line,
  dark,
}: {
  title: string
  sub: string
  subTone: string
  line: string
  dark: boolean
}) {
  const c = dark
    ? { back: 'bg-white/10 ring-1 ring-white/15', shadow: 'shadow-black/30', off: 'text-white/35', accent: 'text-white' }
    : { back: 'bg-page ring-1 ring-line', shadow: 'shadow-ink/15', off: 'text-placeholder', accent: 'text-accent' }
  const deck = PORTFOLIO_DECK.map((slug) => projects.find((p) => p.slug === slug)).filter((p) => p !== undefined)
  const [active, setActive] = useState(0)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive((i) => (i + 1) % deck.length)
    }, SHOWCASE_MS)
    return () => window.clearInterval(timer)
  }, [deck.length])

  const host = deck[active]?.links.find((link) => link.label === '배포 주소' && link.href)?.status

  return (
    <div className="flex flex-1 flex-col gap-6 lg:flex-row lg:items-stretch lg:gap-10">
      <div className="flex flex-1 items-center justify-center py-2 lg:order-2 lg:flex-[3]" aria-hidden="true">
        {/* 높이가 낮은 화면(short)에서는 16:9 화면이 타일 높이(화면의 절반)를 넘지 않게, 높이에서 거꾸로 계산한 너비로 줄인다 */}
        <div className="w-full max-w-lg short:max-w-[calc((50vh-8rem)*16/9)]">
        <div className="relative">
          {/* 뒤에 겹친 두 장: 프로젝트가 여러 개라는 느낌만 준다 */}
          <span className={`absolute inset-x-5 -top-3 h-full rounded-xl ${c.back}`} />
          <span className={`absolute inset-x-2.5 -top-1.5 h-full rounded-xl ${c.back}`} />
          <div className={`relative overflow-hidden rounded-xl bg-surface shadow-2xl ring-1 ring-line ${c.shadow}`}>
            <div className="flex items-center gap-2 border-b border-line bg-page px-2.5 py-1.5">
              <span className="flex gap-1">
                <span className="size-1.5 rounded-full bg-line" />
                <span className="size-1.5 rounded-full bg-line" />
                <span className="size-1.5 rounded-full bg-line" />
              </span>
              <span className="min-w-0 flex-1 truncate rounded bg-surface px-2 py-px text-xs text-muted">{host}</span>
            </div>
            <div className="relative aspect-video overflow-hidden">
              {deck.map((p, i) => {
                const shot = projectScreens[p.slug]?.[0]
                return (
                  shot && (
                    <img
                      key={p.slug}
                      src={shot.src}
                      width={shot.width}
                      height={shot.height}
                      alt=""
                      loading="lazy"
                      className={`absolute inset-0 size-full object-cover object-top ${slideClass(i, active, deck.length)}`}
                    />
                  )
                )
              })}
            </div>
          </div>
        </div>
          {/* 좁은 화면: 창 아래 가로 이름 줄. 넓은 화면과 같이 지금 보이는 프로젝트만 강조색으로 바뀐다 */}
          <ol className="mt-4 grid grid-cols-5 gap-1.5 text-center text-xs font-bold break-keep lg:hidden">
            {deck.map((p, i) => (
              <li key={p.slug} className={`transition-colors duration-500 ${i === active ? c.accent : c.off}`}>
                {p.name}
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="flex flex-col lg:order-1 lg:flex-[2]">
        {/* 넓은 화면: 번호가 붙은 세로 이름 목록. 지금 보이는 프로젝트는 번호와 이름이 강조색으로 바뀐다 */}
        <ol className="hidden flex-1 flex-col justify-center gap-3 lg:flex short:gap-1.5" aria-hidden="true">
          {deck.map((p, i) => (
            <li
              key={p.slug}
              className={`flex items-baseline gap-3 transition-colors duration-500 ${i === active ? c.accent : c.off}`}
            >
              <span className="w-6 shrink-0 font-mono text-sm font-bold">{String(i + 1).padStart(2, '0')}</span>
              <span className="text-2xl font-extrabold tracking-tight short:text-xl">{p.name}</span>
            </li>
          ))}
        </ol>
        <div className={`border-t pt-3.5 ${line}`}>
          <p className="text-2xl font-extrabold tracking-tight lg:text-3xl short:text-2xl">{title}</p>
          <p className={`mt-1.5 text-sm ${subTone}`}>{sub}</p>
        </div>
      </div>
    </div>
  )
}

/**
 * About 타일: "퍼블리싱 → Vue.js → React → FastAPI·AI" 성장 흐름을 한 단계씩 따라가는 진행선.
 * 점이 차례로 켜지고 선이 채워지며, 아래에 그 단계의 설명이 바뀐다. 끝까지 가면 처음부터 다시 한다.
 * '동작 줄이기' 설정에서는 마지막 단계까지 모두 켜진 상태로 멈춰 있다.
 */
function AboutPreview({ dark }: { dark: boolean }) {
  const c = dark
    ? { track: 'bg-white/25', fill: 'bg-white', done: 'bg-white', todo: 'bg-accent ring-2 ring-white/40', glow: 'ring-white/30', num: 'text-white/60' }
    : { track: 'bg-line', fill: 'bg-accent', done: 'bg-accent', todo: 'bg-surface ring-2 ring-line', glow: 'ring-accent/20', num: 'text-muted' }
  const steps = profile.about.flowShort
  // '동작 줄이기'면 처음부터 마지막 단계에 둔다
  const [active, setActive] = useState(() => (prefersReducedMotion() ? steps.length - 1 : 0))

  useEffect(() => {
    if (prefersReducedMotion()) return
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive((i) => (i + 1) % steps.length)
    }, STEP_MS)
    return () => window.clearInterval(timer)
  }, [steps.length])

  const progress = (active / (steps.length - 1)) * 100

  return (
    // @container: 아래 글자 크기를 타일 너비(cqi)에 맞춰 줄여 모든 텍스트가 한 줄에 들어가게 한다
    <div className="@container w-full max-w-md">
      <div className="relative">
        {/* 진행선: 첫 점과 마지막 점의 가운데를 잇는다 */}
        <div className={`absolute top-1.5 right-[12.5%] left-[12.5%] h-0.5 rounded-full ${c.track}`}>
          <div
            className={`h-full rounded-full ${c.fill} transition-[width] duration-1000 ease-snap`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <ol className="relative grid grid-cols-4">
          {steps.map((step, i) => (
            <li key={step} className="flex flex-col items-center gap-2.5">
              <span
                className={`size-3.5 rounded-full transition duration-700 ease-snap ${
                  i <= active ? c.done : c.todo
                } ${i === active ? `scale-125 ring-4 ${c.glow}` : ''}`}
              />
              <span
                className={`text-[min(0.8125rem,3cqi)] font-semibold whitespace-nowrap transition-opacity duration-700 ${i === active ? 'opacity-100' : 'opacity-55'}`}
              >
                {step}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <p className="mt-6 flex items-baseline justify-center gap-2 whitespace-nowrap short:mt-4">
        <span className={`font-mono text-[min(0.75rem,3cqi)] ${c.num}`}>
          0{active + 1} / 0{steps.length}
        </span>
        <span key={active} className="animate-fade-up text-[min(1rem,3.7cqi)] font-bold">
          {profile.about.flow[active]}
        </span>
      </p>
    </div>
  )
}

/**
 * Skills 타일: 실무로 다진 기술과 React부터 AI까지 확장한 기술이 서로 반대 방향으로 흐르는 두 줄.
 * '동작 줄이기' 설정에서는 전역 규칙으로 애니메이션이 꺼져 멈춘 줄로 보인다.
 */
function SkillsPreview() {
  return (
    <div className="grid w-full min-w-0 gap-4">
      <SkillRow label="실무 7년으로 다진 기술" items={skills.tile.practice} chip="bg-page text-ink" motion="animate-marquee" />
      <SkillRow
        label="React부터 AI까지 확장한 기술"
        items={skills.tile.learned}
        chip="bg-accent/10 text-accent-strong"
        motion="animate-marquee-reverse"
      />
    </div>
  )
}

function SkillRow({ label, items, chip, motion }: { label: string; items: string[]; chip: string; motion: string }) {
  return (
    <div className="min-w-0">
      <p className="mb-2 text-xs font-bold tracking-wide text-subtle short:mb-1.5">{label}</p>
      <div className="mask-fade-x overflow-hidden">
        <div className={`flex w-max ${motion}`}>
          {/* 같은 목록 두 벌: 앞 벌이 다 지나가면 뒷 벌이 그 자리를 이어받는다 */}
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex shrink-0 gap-2 pr-2">
              {items.map((item) => (
                <li key={item} className={`rounded-full px-3.5 py-2 text-sm font-bold whitespace-nowrap short:py-1.5 ${chip}`}>
                  {item}
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  )
}

function Preview({ section, dark }: { section: Exclude<SectionId, 'intro' | 'projects'>; dark: boolean }) {
  switch (section) {
    case 'about':
      return <AboutPreview dark={dark} />
    case 'skills':
      return <SkillsPreview />
  }
}
