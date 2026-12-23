import { useEffect, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { experience, keywords, profile, projects, skills } from '../data'
import { projectShots } from '../data/projectShots'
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

/** Portfolio 타일에 겹쳐 놓을 프로젝트(slug), 뒤에서 앞 순서 */
const DECK = ['story', 'gem', 'eatlicious', 'eatlog', 'portfolio-site']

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
      <div className="@container flex flex-1 items-center justify-center py-4">
        <IntroHeadline />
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
 * "약 7년 동안 화면을 만들어 온 / [프론트엔드] 개발자"
 * 첫 줄은 처음 한 번만 단어가 하나씩 떠오르고 그 뒤로는 고정이다.
 * 강조 단어가 바뀔 때마다 둘째 줄([단어] 개발자)만 흐려지며 사라졌다가 단어가 하나씩 다시 떠오른다.
 * 둘째 줄을 통째로 다시 그리기 때문에 단어 길이가 달라도 중간에 자리가 밀리는 모습이 보이지 않는다.
 * 바뀌는 단어와 '개발자'는 한 줄에 두고, 글자 크기는 타일 너비(cqi)에 맞춰 줄어든다.
 * 타일 링크에 aria-label이 있어 화면 읽기 프로그램에는 바뀌는 글자를 읽히지 않는다.
 */
function IntroHeadline() {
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
    <p className="text-center text-[min(1.875rem,8.5cqi)] leading-snug font-bold tracking-tight">
      {words.map((word, i) => (
        <span key={i}>
          <span className="inline-block animate-word-in" style={delay(i)}>
            {word}
          </span>{' '}
        </span>
      ))}
      <br />
      <span key={index} className={`inline-block whitespace-nowrap ${leaving ? 'animate-headline-out' : ''}`}>
        <span className="inline-block animate-word-in text-accent" style={lineDelay(0)}>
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
 * About 타일: "퍼블리싱 → Vue.js → React → FastAPI·AI" 성장 흐름을 한 단계씩 따라가는 진행선.
 * 점이 차례로 켜지고 선이 채워지며, 아래에 그 단계의 설명이 바뀐다. 끝까지 가면 처음부터 다시 한다.
 * '동작 줄이기' 설정에서는 마지막 단계까지 모두 켜진 상태로 멈춰 있다.
 */
function AboutPreview() {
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
        <div className="absolute top-1.5 right-[12.5%] left-[12.5%] h-0.5 rounded-full bg-white/25">
          <div
            className="h-full rounded-full bg-white transition-[width] duration-1000 ease-snap"
            style={{ width: `${progress}%` }}
          />
        </div>
        <ol className="relative grid grid-cols-4">
          {steps.map((step, i) => (
            <li key={step} className="flex flex-col items-center gap-2.5">
              <span
                className={`size-3.5 rounded-full transition duration-700 ease-snap ${
                  i <= active ? 'bg-white' : 'bg-accent ring-2 ring-white/40'
                } ${i === active ? 'scale-125 ring-4 ring-white/30' : ''}`}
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
      <p className="mt-6 flex items-baseline justify-center gap-2 whitespace-nowrap">
        <span className="font-mono text-[min(0.75rem,3cqi)] text-white/60">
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
      <SkillRow label="실무 약 7년으로 다진 기술" items={skills.tile.practice} chip="bg-page text-ink" motion="animate-marquee" />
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
      <p className="mb-2 text-xs font-bold tracking-wide text-subtle">{label}</p>
      <div className="mask-fade-x overflow-hidden">
        <div className={`flex w-max ${motion}`}>
          {/* 같은 목록 두 벌: 앞 벌이 다 지나가면 뒷 벌이 그 자리를 이어받는다 */}
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex shrink-0 gap-2 pr-2">
              {items.map((item) => (
                <li key={item} className={`rounded-full px-3.5 py-2 text-sm font-bold whitespace-nowrap ${chip}`}>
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

function Preview({ section }: { section: Exclude<SectionId, 'intro'> }) {
  switch (section) {
    case 'about':
      return <AboutPreview />
    case 'skills':
      return <SkillsPreview />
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
      // 뒤에서 앞 순서로 쌓는다. 마지막이 맨 앞 카드
      const deck = DECK.map((slug) => projects.find((p) => p.slug === slug)).filter((p) => p !== undefined)
      // 같은 각도로 계단처럼 쌓아, 뒤 카드의 이름(왼쪽 아래)이 앞 카드에 가리지 않게 한다
      const layers = [
        '-translate-x-14 translate-y-12',
        '-translate-x-7 translate-y-6',
        '',
        'translate-x-7 -translate-y-6',
        'translate-x-14 -translate-y-12',
      ]
      return (
        // 카드가 위아래로 퍼진 만큼 my로 자리를 잡아, 모바일에서 타일 높이가 모자라지 않게 한다
        <div className="relative my-14 h-22 w-40 -rotate-3">
          {deck.map((p, i) => {
            const shot = projectShots[p.slug]
            return (
              <span key={p.slug} className={`absolute inset-0 flex items-end overflow-hidden rounded-lg bg-ink px-2.5 pb-1 text-xs leading-5 font-extrabold shadow-lg shadow-black/40 ring-1 ring-white/15 ${layers[i]}`}>
                {shot ? (
                  <>
                    <img src={shot.src} width={shot.width} height={shot.height} alt="" className="absolute inset-0 size-full object-cover object-top" />
                    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-ink/80 to-transparent" />
                  </>
                ) : (
                  // 캡처가 없는 카드는 불투명하게 칠해 뒤 카드가 비치지 않게 한다
                  <span aria-hidden="true" className="absolute inset-0 bg-white/15" />
                )}
                <span className="relative text-white">{p.name}</span>
              </span>
            )
          })}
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
