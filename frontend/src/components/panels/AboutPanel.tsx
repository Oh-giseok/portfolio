import { useId, useState, type CSSProperties } from 'react'
import { experience, findProject, profile, type Experience } from '../../data'
import { pathFor } from '../../lib/routes'
import { Lead, PanelHeading, SubHeading, type PanelProps } from '../PanelParts'

/** 차례로 떠오르게 할 때 쓰는 지연(ms). 패널이 열리는 움직임(content-in)이 끝난 뒤 시작한다 */
const delay = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` })

export function AboutPanel(props: PanelProps) {
  const { about } = profile
  return (
    <>
      <PanelHeading {...props}>
        {about.title[0]}
        <br />
        {about.title[1]}
      </PanelHeading>
      <Lead>{about.lead}</Lead>

      {/* 좁은 화면에서는 한 줄 가로 배치(숫자 왼쪽, 설명 오른쪽)로 설명이 줄바꿈되지 않게 한다 */}
      <dl className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {about.highlights.map((item, i) => (
          <div
            key={item.label}
            className="flex flex-row-reverse items-center justify-end gap-4 rounded-2xl bg-white/10 px-5 py-4 ring-1 ring-white/20 animate-rise sm:flex-col-reverse sm:items-start sm:gap-1 sm:p-5"
            style={delay(300 + i * 90)}
          >
            <dt className="text-sm leading-snug opacity-80">{item.label}</dt>
            <dd className="w-24 shrink-0 text-3xl font-extrabold tracking-tight sm:w-auto sm:text-4xl">{item.value}</dd>
          </div>
        ))}
      </dl>

      {/* 걸어온 흐름과 회사별 경력을 타임라인 하나로 합친다 (D-06: Experience 섹션도 About에 모음) */}
      <SubHeading>걸어온 길</SubHeading>
      <ol className="relative mt-6">
        {/* 단계를 잇는 세로 진행선 */}
        <span
          aria-hidden="true"
          className="absolute top-4 bottom-4 left-4 w-0.5 origin-top -translate-x-1/2 rounded-full bg-white/35 animate-draw-down"
          style={delay(650)}
        />
        {experience.map((job, i) =>
          job.brief ? (
            <BriefStep key={job.org} job={job} index={i} />
          ) : (
            <CareerStep
              key={job.org}
              job={job}
              index={i}
              number={experience.slice(0, i + 1).filter((j) => !j.brief).length}
              last={i === experience.length - 1}
            />
          ),
        )}
      </ol>

      {/* 일하는 방식: 원칙 문장을 크게, 사례는 한 줄로 줄이고 근거 프로젝트 상세로 바로 가게 한다. 긴 설명(desc)은 챗봇 근거로 쓴다 */}
      <SubHeading>일하는 방식</SubHeading>
      <ol className="mt-5 border-t border-white/25">
        {about.ways.map((way, i) => (
          <li
            key={way.title}
            className="grid gap-x-8 gap-y-3 border-b border-white/25 py-7 animate-rise sm:grid-cols-[3rem_1fr] lg:grid-cols-[3rem_1fr_auto] lg:items-center"
            style={delay(1900 + i * 120)}
          >
            <span className="font-mono text-sm font-bold opacity-60" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <div className="min-w-0">
              <h3 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{way.title}</h3>
              <p className="mt-2 leading-relaxed opacity-85">{way.point}</p>
            </div>
            <ul className="flex flex-wrap gap-2 sm:col-start-2 lg:col-start-auto lg:justify-end" aria-label="근거 프로젝트">
              {way.projects.map((slug) => (
                <li key={slug}>
                  <ProjectLink slug={slug} />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </>
  )
}

/** 처음에 보여 줄 작업 수. 나머지는 '더 보기'로 펼친다 */
const SHOWN = 3

/** 타임라인 한 단계: 회사·기간, 그때 쓴 기술, 대표 작업. 가장 최근 단계는 점을 흰색으로 강조한다 */
function CareerStep({ job, index, number, last }: { job: Experience; index: number; number: number; last: boolean }) {
  const [more, setMore] = useState(false)
  const listId = useId()
  const items = more ? job.items : job.items.slice(0, SHOWN)
  const hidden = job.items.length - SHOWN
  return (
    <li className="relative flex gap-4 pb-10 animate-rise last:pb-0 sm:gap-5" style={delay(700 + index * 220)}>
      <span
        aria-hidden="true"
        className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${
          last ? 'bg-white text-accent-strong ring-4 ring-white/30' : 'bg-accent-strong ring-2 ring-white/60'
        }`}
      >
        {number}
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <h3 className="text-lg font-bold tracking-tight sm:text-xl">{job.org}</h3>
        <p className="mt-1 text-sm font-semibold opacity-80">
          {job.role} · {job.period}
        </p>
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="이때 다룬 기술">
          {job.tags.map((tag) => (
            <li key={tag} className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold ring-1 ring-white/25">
              {tag}
            </li>
          ))}
          {/* 일했던 서비스가 어떤 곳인지 보여 주는 링크. 지금 화면은 퇴사 뒤 바뀌었을 수 있다 */}
          {job.sites?.map((site) => (
            <li key={site.href}>
              <a
                href={site.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-accent-strong transition hover:bg-white/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {site.label} ↗<span className="sr-only"> 사이트 (새 탭에서 열림)</span>
              </a>
            </li>
          ))}
        </ul>
        <ul id={listId} className="mt-4 grid gap-1.5 rounded-2xl bg-white/10 p-4 leading-relaxed ring-1 ring-white/15 sm:p-5">
          {items.map((item) => (
            <li key={item} className="flex gap-2.5">
              <span aria-hidden="true" className="mt-2.5 size-1.5 flex-none rounded-full bg-white/70" />
              {item}
            </li>
          ))}
          {hidden > 0 && (
            <li>
              <button
                type="button"
                aria-expanded={more}
                aria-controls={listId}
                onClick={() => setMore((v) => !v)}
                className="mt-1 rounded-full text-sm font-bold underline-offset-4 opacity-80 hover:underline hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                {more ? '접기' : `더 보기 +${hidden}`}
              </button>
            </li>
          )}
        </ul>
      </div>
    </li>
  )
}

/** 경력 앞의 교육 과정처럼 작게 보여 줄 단계. 번호 없이 작은 점과 한 줄로 둔다(작업 목록은 챗봇 근거로만 쓴다) */
function BriefStep({ job, index }: { job: Experience; index: number }) {
  return (
    <li className="relative flex gap-4 pb-8 animate-rise sm:gap-5" style={delay(700 + index * 220)}>
      <span aria-hidden="true" className="relative z-10 grid size-8 shrink-0 place-items-center">
        <span className="size-3 rounded-full bg-white/60 ring-4 ring-accent-strong" />
      </span>
      <div className="min-w-0 flex-1 pt-1 opacity-85">
        <h3 className="font-bold">{job.org}</h3>
        <p className="mt-0.5 text-sm">
          {job.role} · {job.period}
        </p>
        <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="배운 기술">
          {job.tags.map((tag) => (
            <li key={tag} className="rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-white/30">
              {tag}
            </li>
          ))}
        </ul>
      </div>
    </li>
  )
}

/**
 * 근거 프로젝트 상세로 가는 알약 링크. 주소만 바꾸고 popstate를 알려 App이 그 주소의 화면을 띄우게 한다
 * (뒤로 가기를 누르면 About으로 돌아온다). 새 탭 열기 같은 수정 키 클릭은 브라우저에 맡긴다.
 */
function ProjectLink({ slug }: { slug: string }) {
  const project = findProject(slug)
  if (!project) return null
  const href = pathFor('portfolio', slug)
  return (
    <a
      href={href}
      onClick={(e) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        window.history.pushState(null, '', href)
        window.dispatchEvent(new PopStateEvent('popstate'))
      }}
      className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-sm font-bold whitespace-nowrap text-accent-strong transition duration-200 ease-snap hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      {project.name}
      <span aria-hidden="true">→</span>
    </a>
  )
}
