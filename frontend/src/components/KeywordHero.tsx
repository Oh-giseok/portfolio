import { useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { defaultKeyword, keywords, profile, type Keyword } from '../data'
import { splitEmphasis } from '../lib/emphasis'
import { centerInside } from '../lib/geometry'

/**
 * "저는 [ 키워드 ] 개발자" 문장의 칸에 키워드를 끌어 넣으면 아래 설명이 바뀐다 (D-04).
 * 드래그가 어려운 사용자를 위해 키워드를 누르거나 키보드(Tab → Enter)로도 고를 수 있다.
 * 칸을 누르면 기본 키워드로 돌아간다.
 */
export function KeywordHero() {
  const [selectedId, setSelectedId] = useState(defaultKeyword.id)
  const [swapCount, setSwapCount] = useState(0)
  const [isOver, setIsOver] = useState(false)
  const slotRef = useRef<HTMLButtonElement>(null)
  const pillRef = useRef<HTMLSpanElement>(null)
  const widthBefore = useRef<number | null>(null)

  const selected = keywords.find((k) => k.id === selectedId) ?? defaultKeyword
  const slotText = ('slot' in selected && selected.slot) || selected.label

  const select = (id: string) => {
    if (id === selectedId) return
    widthBefore.current = pillRef.current?.getBoundingClientRect().width ?? null
    setSelectedId(id)
    setSwapCount((n) => n + 1)
  }

  // 칸 너비를 이전 너비에서 새 글자 너비로 부드럽게 바꾼다
  useLayoutEffect(() => {
    const el = pillRef.current
    const from = widthBefore.current
    if (!el || from === null) return
    widthBefore.current = null
    el.style.width = 'auto'
    const to = el.getBoundingClientRect().width
    el.style.width = `${from}px`
    void el.offsetWidth
    el.style.width = `${to}px`
  }, [selectedId])

  return (
    <div className="relative flex min-h-screen flex-col justify-center gap-10 overflow-hidden p-6 pt-20 pb-24 sm:p-12 lg:p-18">
      <div className="relative z-10 max-w-3xl xl:max-w-[54%]">
        {/* 고른 키워드에 쓰인 기술 */}
        <p className="mb-5 min-h-[1.5em] font-mono text-sm text-accent">
          Frontend Developer —{' '}
          <span key={swapCount} className="inline-block animate-fade-up">
            {selected.skills.join(' · ')}
          </span>
        </p>
        <p className="flex flex-wrap items-center gap-x-[0.28em] gap-y-[0.15em] text-4xl leading-tight font-semibold tracking-tight text-subtle sm:text-5xl lg:text-6xl">
          <span>저는</span>
          <button
            ref={slotRef}
            type="button"
            onClick={() => select(defaultKeyword.id)}
            aria-label={`선택된 키워드: ${slotText}. 누르면 처음으로`}
            className={`relative inline-flex cursor-pointer rounded-full p-1.5 outline-accent focus-visible:outline-3 focus-visible:outline-offset-4 ${isOver ? 'outline-2 outline-dashed' : 'outline-[1.5px] outline-solid'}`}
          >
            <span
              ref={pillRef}
              onTransitionEnd={(e) => {
                if (e.propertyName === 'width') e.currentTarget.style.width = 'auto'
              }}
              className={`inline-flex justify-center overflow-hidden rounded-full px-[0.55em] py-[0.1em] font-bold whitespace-nowrap text-white transition-[width,transform,background-color] duration-350 ease-snap ${isOver ? 'scale-106 bg-accent' : 'bg-accent-strong'}`}
            >
              <span key={swapCount} className="inline-block animate-swap-in">
                {slotText}
              </span>
            </span>
          </button>
          <span>개발자</span>
          <span>
            <span className="font-extrabold text-ink">{profile.name}</span>
            입니다.
          </span>
        </p>
        <div aria-live="polite" className="mt-6 min-h-[3.2em] max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">
          <p key={swapCount} className="animate-fade-up">
            {splitEmphasis(selected.desc).map((part, i) =>
              part.strong ? (
                <strong key={i} className="text-ink">
                  {part.text}
                </strong>
              ) : (
                part.text
              ),
            )}
          </p>
        </div>
        <p className="mt-7 font-mono text-xs text-subtle">키워드를 끌어 칸에 놓거나 눌러 보세요 · 칸을 누르면 처음으로</p>
      </div>

      <ul aria-label="키워드" className="relative z-20 flex flex-wrap gap-3 xl:absolute xl:top-[10%] xl:right-[3%] xl:bottom-[10%] xl:block xl:w-[42%]">
        {keywords.map((k, i) => (
          <li
            key={k.id}
            className="animate-pill-in xl:absolute xl:top-(--y) xl:left-(--x) has-[.is-dragging]:z-10"
            // 하나씩 차례로 떨어지듯 나타난다
            style={{ '--x': `${k.x}%`, '--y': `${k.y}%`, animationDelay: `${200 + i * 45}ms` } as CSSProperties}
          >
            {/* 둥둥 떠 있는 움직임. 키워드마다 속도·방향·시작 시점을 달리해 함께 움직이지 않게 한다. 끄는 동안은 멈춘다. */}
            <div
              className="animate-float has-[.is-dragging]:[animation-play-state:paused]"
              style={
                {
                  animationDuration: `${3.6 + (i % 5) * 0.55}s`,
                  animationDelay: `-${(i * 0.83) % 4}s`,
                  '--float-x': `${((i % 3) - 1) * 6}px`,
                  '--float-y': `${-(12 + (i % 4) * 3)}px`,
                } as CSSProperties
              }
            >
              <KeywordPill keyword={k} used={k.id === selectedId} slotRef={slotRef} onSelect={select} onOver={setIsOver} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

type PillProps = {
  keyword: Keyword
  used: boolean
  slotRef: RefObject<HTMLButtonElement | null>
  onSelect: (id: string) => void
  onOver: (over: boolean) => void
}

type DragState = { x: number; y: number; dx: number; dy: number; moved: boolean }

/** 키워드 크기. 위치(x, y)는 이 크기를 기준으로 겹치지 않게 정했다. */
const PILL_SIZE: Record<string, string> = {
  sm: 'px-4 py-2.5 text-sm font-medium',
  md: 'px-5.5 py-3.5 text-base font-semibold',
  lg: 'px-6.5 py-4 text-lg font-bold',
}

const DRAG_THRESHOLD = 5
const DROP_PADDING = 24

function KeywordPill({ keyword, used, slotRef, onSelect, onOver }: PillProps) {
  const ref = useRef<HTMLButtonElement>(null)
  const drag = useRef<DragState | null>(null)
  const suppressClick = useRef(false)
  const [dragging, setDragging] = useState(false)

  const overSlot = () => {
    const pill = ref.current?.getBoundingClientRect()
    const slot = slotRef.current?.getBoundingClientRect()
    return Boolean(pill && slot && centerInside(pill, slot, DROP_PADDING))
  }

  const finish = () => {
    const el = ref.current
    const d = drag.current
    drag.current = null
    if (!el || !d || !d.moved) return // 끌지 않고 누른 것은 click이 처리한다

    suppressClick.current = true
    setTimeout(() => (suppressClick.current = false), 0)
    const hit = overSlot()
    onOver(false)
    setDragging(false)

    // 칸에 놓았든 아니든 키워드는 원래 자리로 돌아간다(transition). 고른 키워드는 강조색으로 남는다.
    if (hit) onSelect(keyword.id)
    el.style.transform = ''
    el.style.rotate = ''
  }

  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={used}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        suppressClick.current = false
        drag.current = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, moved: false }
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        const d = drag.current
        if (!d) return
        const dx = e.clientX - d.x
        const dy = e.clientY - d.y
        if (!d.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return
        if (!d.moved) {
          d.moved = true
          setDragging(true)
        }
        d.dx = dx
        d.dy = dy
        e.currentTarget.style.transform = `translate(${dx}px, ${dy}px) scale(1.06)`
        e.currentTarget.style.rotate = '0deg'
        onOver(overSlot())
      }}
      onPointerUp={finish}
      onPointerCancel={finish}
      onClick={() => {
        if (suppressClick.current) {
          suppressClick.current = false
          return
        }
        if (!used) onSelect(keyword.id)
      }}
      style={{ rotate: `${keyword.r}deg` }}
      className={[
        'touch-none rounded-full whitespace-nowrap select-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink',
        PILL_SIZE[keyword.size ?? 'md'] ?? PILL_SIZE.md,
        dragging
          ? 'is-dragging cursor-grabbing bg-surface text-ink shadow-xl shadow-ink/20 transition-none'
          : 'cursor-grab transition duration-450 ease-spring',
        used
          ? 'bg-accent-strong text-white shadow-md shadow-accent/25'
          : 'bg-surface text-ink shadow-md shadow-ink/10 hover:shadow-lg hover:shadow-ink/15',
      ].join(' ')}
    >
      {keyword.label}
    </button>
  )
}
