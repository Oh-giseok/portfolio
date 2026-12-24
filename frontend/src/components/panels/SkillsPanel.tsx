import { useRef, useState, type RefObject } from 'react'
import { codeSamples, skills, type CodeSample } from '../../data'
import { skillLogos, skillShots } from '../../data/skillShots'
import { Lead, PanelHeading, type PanelProps } from '../PanelParts'

type Work = { what: string; where: string }
const details: Record<string, Work[]> = skills.details

/** 발췌한 코드의 공통 들여쓰기를 걷어 내 왼쪽에 붙여 보여 준다 */
const dedent = (code: string) => {
  const lines = code.split('\n')
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length))
  return lines.map((l) => l.slice(indent)).join('\n')
}

/** 같은 곳(where)에서 한 작업은 카드 하나로 묶는다. 처음 나온 순서를 지킨다 */
const groupByPlace = (works: Work[]) => {
  const places = new Map<string, string[]>()
  for (const { where, what } of works) places.set(where, [...(places.get(where) ?? []), what])
  return [...places].map(([where, whats]) => ({ where, whats }))
}

const ALL = -1

/** 화면 위쪽에 떠 있는 "목록으로" 버튼에 가리지 않게 남겨 둘 여백(px). 기술 항목의 scroll-mt-28(112px)과 같게 둔다 */
const TOP_GAP = 112
const total = skills.groups.reduce((sum, group) => sum + group.items.length, 0)

/**
 * 기술 전체를 큰 글자로 한 화면에 흘려 쓰는 "포스터" 방식.
 * 위의 분야 버튼을 고르면 그 분야 기술만 진하게 남고 나머지는 흐려지며,
 * 그 기술을 어디에 썼는지 아래에 바뀌어 나타난다(aria-live로 읽힘).
 * 고른 분야의 기술이 화면 밖에 있으면 그 첫 기술이 보이게 스크롤한다.
 */
export function SkillsPanel(props: PanelProps) {
  const [picked, setPicked] = useState(ALL)
  const group = picked === ALL ? null : skills.groups[picked]
  const [opened, setOpened] = useState<{ item: string; group: number } | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const posterRef = useRef<HTMLUListElement>(null)

  const pick = (index: number) => {
    setPicked(index)
    if (index === ALL) return
    const items = [...(posterRef.current?.querySelectorAll<HTMLElement>(`[data-group="${index}"]`) ?? [])]
    if (items.length === 0) return
    const hidden = items.some((el) => {
      const rect = el.getBoundingClientRect()
      return rect.top < TOP_GAP || rect.bottom > window.innerHeight
    })
    if (!hidden) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    items[0].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  const openSkill = (item: string, groupIndex: number) => {
    setOpened({ item, group: groupIndex })
    dialogRef.current?.showModal()
  }

  return (
    <>
      <PanelHeading {...props}>Skills</PanelHeading>
      <Lead>{skills.lead}</Lead>

      <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="분야 고르기">
        {[{ title: `전체 ${total}`, index: ALL }, ...skills.groups.map((g, index) => ({ title: g.title, index }))].map(
          ({ title, index }) => {
            const on = picked === index
            return (
              <button
                key={title}
                type="button"
                aria-pressed={on}
                onClick={() => pick(index)}
                className={`cursor-pointer rounded-full px-4 py-2 text-sm font-bold transition duration-200 ease-snap active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink ${
                  on ? 'bg-ink text-white' : 'bg-surface text-muted ring-1 ring-line hover:text-ink hover:ring-ink/30'
                }`}
              >
                {title}
              </button>
            )
          },
        )}
      </div>

      {/* 640px 이상에서는 한 줄로 둔다. 넘치면 말줄임(…)으로 자르고 전체 문장은 title로 보여 준다 */}
      <p aria-live="polite" className="mt-6 min-h-14 text-sm leading-relaxed text-muted sm:min-h-7 lg:text-base">
        {group ? (
          <span
            key={picked}
            title={`${group.title} — ${group.where}`}
            className="inline-block max-w-full animate-fade-up sm:truncate sm:align-bottom"
          >
            <strong className="text-ink">{group.title}</strong> — {group.where}
          </span>
        ) : (
          '분야를 고르면 그 기술을 어디에 썼는지 보여 드려요.'
        )}
      </p>

      {/* 포스터: 모든 기술을 한 흐름으로. 실무 기술은 한 단계 크게 */}
      <ul ref={posterRef} className="mt-6 flex flex-wrap items-baseline gap-x-5 gap-y-1 sm:gap-x-7">
        {skills.groups.flatMap((g, gi) =>
          g.items.map((item, ii) => {
            const dim = picked !== ALL && picked !== gi
            const lit = picked === gi
            return (
              <li
                key={`${g.title}-${item}`}
                data-group={gi}
                style={{ animationDelay: `${250 + (gi * 4 + ii) * 25}ms` }}
                className={`animate-rise scroll-mt-28 ${gi === 0 ? 'text-4xl sm:text-6xl' : 'text-3xl sm:text-5xl'}`}
              >
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => openSkill(item, gi)}
                  className={`cursor-pointer rounded-lg text-left font-extrabold tracking-tight underline-offset-8 transition duration-500 ease-snap hover:text-accent hover:underline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink ${
                    lit ? 'text-accent' : dim ? 'text-placeholder/50' : 'text-ink'
                  }`}
                >
                  {item}
                </button>
              </li>
            )
          }),
        )}
      </ul>

      <SkillDialog dialogRef={dialogRef} opened={opened} onClosed={() => setOpened(null)} />
    </>
  )
}

/**
 * 기술 하나에 대한 작업 모달. 브라우저 기본 <dialog>(showModal)를 써서
 * 포커스 가두기, 바깥 비활성화, Esc 닫기, 닫은 뒤 원래 버튼으로 포커스 복귀를 브라우저에 맡긴다.
 */
function SkillDialog({
  dialogRef,
  opened,
  onClosed,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>
  opened: { item: string; group: number } | null
  onClosed: () => void
}) {
  const close = () => dialogRef.current?.close()
  const works = opened ? (details[opened.item] ?? []) : []
  const group = opened ? skills.groups[opened.group] : null
  const sample = opened ? codeSamples[opened.item] : undefined
  const shot = opened ? skillShots[opened.item] : undefined
  const logo = opened ? skillLogos[opened.item] : undefined

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="skill-dialog-title"
      onClose={onClosed}
      // Esc는 모달만 닫고, 섹션을 닫는 전역 Esc 처리까지 올라가지 않게 한다
      onKeyDown={(e) => e.key === 'Escape' && e.stopPropagation()}
      // 바깥(배경)을 누르면 닫는다
      onClick={(e) => e.target === e.currentTarget && close()}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(40rem,calc(100%-2rem))] overflow-y-auto rounded-3xl bg-surface p-0 text-ink shadow-2xl shadow-ink/20 backdrop:bg-ink/40 backdrop:backdrop-blur-sm open:animate-swap-in"
    >
      {opened && group && (
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-accent">{group.title}</p>
              <h2 id="skill-dialog-title" className="mt-1 flex items-center gap-3 text-3xl font-extrabold tracking-tight">
                {logo && (
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-page">
                    <img src={logo} alt="" width={24} height={24} className="size-6" />
                  </span>
                )}
                {opened.item}
              </h2>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="닫기"
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-page text-lg font-bold transition hover:bg-line active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
            >
              ×
            </button>
          </div>

          {works.length > 0 ? (
            <ul className="mt-6 grid gap-3">
              {groupByPlace(works).map(({ where, whats }) => (
                <li key={where} className="rounded-2xl bg-page p-4">
                  <p className="text-xs font-bold text-muted">{where}</p>
                  {whats.length === 1 ? (
                    <p className="mt-1 leading-relaxed font-semibold">{whats[0]}</p>
                  ) : (
                    <ul className="mt-1.5 grid list-disc gap-1.5 pl-5 leading-relaxed font-semibold marker:text-subtle">
                      {whats.map((what) => (
                        <li key={what}>{what}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 rounded-2xl bg-page p-4 leading-relaxed text-muted">
              {group.where}
              <span className="mt-2 block text-sm">이 기술의 자세한 작업 설명은 정리 중이에요.</span>
            </p>
          )}

          {sample && <CodeWindow sample={sample} />}
          {shot && (
            <figure className="mt-6">
              <img
                src={shot.src}
                width={shot.width}
                height={shot.height}
                alt={shot.alt}
                loading="lazy"
                className="h-auto w-full rounded-2xl shadow-lg ring-1 ring-line"
              />
              <figcaption className="mt-2 text-sm leading-relaxed text-muted">{shot.caption}</figcaption>
            </figure>
          )}
        </div>
      )}
    </dialog>
  )
}

/** 이 레포의 실제 코드 발췌를 편집기 창처럼 보여 준다. 이미지가 아닌 글자라서 선택·복사하고 화면 읽기 프로그램으로 읽을 수 있다 */
function CodeWindow({ sample }: { sample: CodeSample }) {
  return (
    <figure className="mt-6">
      <div className="overflow-hidden rounded-2xl bg-ink text-white shadow-lg shadow-ink/20">
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-2.5">
          <span aria-hidden="true" className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-white/25" />
            <span className="size-2.5 rounded-full bg-white/25" />
            <span className="size-2.5 rounded-full bg-white/25" />
          </span>
          <span className="truncate font-mono text-xs text-white/60">
            {sample.project && <span className="mr-2 font-sans font-bold text-white/85">{sample.project}</span>}
            {sample.example && (
              <span className="mr-2 rounded-full bg-white/15 px-2 py-0.5 font-sans font-bold text-white">예시 코드</span>
            )}
            {sample.file}
          </span>
        </div>
        {/* 가로로 긴 줄은 스크롤. 키보드로도 스크롤할 수 있게 tabIndex를 둔다 */}
        <pre tabIndex={0} className="overflow-x-auto p-4 [tab-size:2] text-xs leading-relaxed focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent sm:text-[0.8125rem]">
          <code className="font-mono">{dedent(sample.code)}</code>
        </pre>
      </div>
      <figcaption className="mt-2 text-sm leading-relaxed text-muted">
        {sample.caption}
        {sample.url && (
          <>
            {' '}
            <a
              href={sample.url}
              target="_blank"
              rel="noreferrer"
              className="font-semibold whitespace-nowrap text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              GitHub에서 보기 ↗<span className="sr-only"> (새 탭에서 열림)</span>
            </a>
          </>
        )}
      </figcaption>
    </figure>
  )
}
