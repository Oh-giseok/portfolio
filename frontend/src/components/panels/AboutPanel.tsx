import type { CSSProperties } from 'react'
import { experience, profile } from '../../data'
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

      <SubHeading>걸어온 흐름</SubHeading>
      <ol className="relative mt-6">
        {/* 단계를 잇는 세로 진행선 */}
        <span
          aria-hidden="true"
          className="absolute top-4 bottom-4 left-4 w-0.5 origin-top -translate-x-1/2 rounded-full bg-white/35 animate-draw-down"
          style={delay(650)}
        />
        {about.flow.map((step, i) => {
          const last = i === about.flow.length - 1
          return (
            <li
              key={step}
              className="relative flex gap-4 pb-7 animate-rise last:pb-0 sm:gap-5"
              style={delay(700 + i * 220)}
            >
              <span
                aria-hidden="true"
                className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${
                  last ? 'bg-white text-accent-strong ring-4 ring-white/30' : 'bg-accent-strong ring-2 ring-white/60'
                }`}
              >
                {i + 1}
              </span>
              <div className="min-w-0 pt-0.5">
                <p className="text-lg font-bold tracking-tight sm:text-xl">
                  {about.flowShort[i]}
                  {last && (
                    <span className="ml-2 rounded-full bg-white/20 px-2 py-0.5 align-middle text-xs font-semibold">
                      지금
                    </span>
                  )}
                </p>
                <p className="mt-1 leading-relaxed opacity-85">{step}</p>
              </div>
            </li>
          )
        })}
      </ol>

      {/* 회사별 경력. Experience 섹션을 합쳐 경력 이야기를 About 한 곳에 모은다 (D-06) */}
      <SubHeading>경력</SubHeading>
      <ol className="mt-5 grid gap-3">
        {experience.map((job, i) => (
          <li
            key={job.org}
            className="rounded-2xl bg-white/10 p-5 ring-1 ring-white/20 animate-rise sm:p-6"
            style={delay(1500 + i * 120)}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="text-lg font-bold tracking-tight sm:text-xl">{job.org}</h3>
              <p className="text-sm font-semibold opacity-80">
                {job.role} · {job.period}
              </p>
            </div>
            {/* 일했던 서비스가 어떤 곳인지 보여 주는 링크. 지금 화면은 퇴사 뒤 바뀌었을 수 있다 */}
            {job.sites && (
              <ul className="mt-3 flex flex-wrap gap-2" aria-label={`${job.short} 서비스 사이트`}>
                {job.sites.map((site) => (
                  <li key={site.href}>
                    <a
                      href={site.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-sm font-semibold ring-1 ring-white/25 transition hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      {site.label} ↗<span className="sr-only"> (새 탭에서 열림)</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <ul className="mt-3 grid gap-1.5 leading-relaxed opacity-90 sm:grid-cols-2 sm:gap-x-8">
              {job.items.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <span aria-hidden="true" className="mt-2.5 size-1.5 flex-none rounded-full bg-white/70" />
                  {item}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      <SubHeading>일하는 방식</SubHeading>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {about.ways.map((way, i) => (
          <li
            key={way.title}
            className="flex flex-col rounded-2xl bg-white/10 p-5 ring-1 ring-white/20 transition duration-200 ease-snap animate-rise hover:-translate-y-1 hover:bg-white/15 sm:p-6"
            style={delay(1900 + i * 120)}
          >
            <span className="text-sm font-bold opacity-60" aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h3 className="mt-2 text-lg font-bold tracking-tight">{way.title}</h3>
            <p className="mt-2 leading-relaxed opacity-90">{way.desc}</p>
            <p className="mt-auto pt-4 text-sm font-semibold opacity-70">
              <span className="sr-only">근거: </span>
              {way.proof}
            </p>
          </li>
        ))}
      </ul>
    </>
  )
}
