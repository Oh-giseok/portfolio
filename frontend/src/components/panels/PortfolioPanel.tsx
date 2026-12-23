import { useLayoutEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { findProject, projects, type Project, type ProjectCase } from '../../data'
import { pathFor } from '../../lib/routes'
import { projectScreens, type ProjectScreen } from '../../data/projectShots'
import { PanelHeading, type PanelProps } from '../PanelParts'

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
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {projects.map((p) => (
          <li key={p.name}>
            <ProjectCard
              project={p}
              linkRef={(el) => {
                if (el) cardLinks.current.set(p.slug, el)
                else cardLinks.current.delete(p.slug)
              }}
              onOpen={() => onOpenProject(p.slug)}
            />
          </li>
        ))}
      </ul>
    </>
  )
}

function ProjectCard({
  project,
  linkRef,
  onOpen,
}: {
  project: Project
  linkRef: (el: HTMLAnchorElement | null) => void
  onOpen: () => void
}) {
  const body = (
    <>
      <h2 className="text-xl font-bold">{project.name}</h2>
      <p className="mt-1 text-sm text-white/65">{project.meta}</p>
      <p className="mt-3 leading-relaxed text-white/90">{project.summary}</p>
      {project.tags.length > 0 && (
        <ul className="mt-3.5 flex flex-wrap gap-1.5" aria-label="담당과 기술">
          {project.tags.map((tag) => (
            <li key={tag} className="rounded-full bg-white/10 px-2.5 py-1 text-xs">
              {tag}
            </li>
          ))}
        </ul>
      )}
    </>
  )
  const box = 'flex h-full flex-col rounded-2xl bg-white/5 p-6 ring-1 ring-white/10'

  if (!project.slug) {
    return (
      <article className={box}>
        {body}
        <p className="mt-auto pt-3.5 text-sm text-white/60">{project.status}</p>
      </article>
    )
  }

  return (
    <a
      ref={linkRef}
      href={pathFor('portfolio', project.slug)}
      onClick={(e) => {
        if (!plainClick(e)) return
        e.preventDefault()
        onOpen()
      }}
      className={`${box} group transition-colors hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white`}
    >
      {body}
      <p className="mt-auto pt-3.5 text-sm font-bold text-white/80">
        {project.status}{' '}
        <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1">
          →
        </span>
      </p>
    </a>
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
      className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-white/80 underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white"
    >
      <span aria-hidden="true">←</span> 프로젝트 목록
    </a>
  )
}

function ProjectDetail({ project, onBack, heading }: { project: Project; onBack: () => void; heading: PanelProps }) {
  const github = project.links.find((link) => link.label === 'GitHub')
  const screens = projectScreens[project.slug] ?? []
  const site = project.links.find((link) => link.label === '배포 주소' && link.href)
  return (
    <article>
      <BackLink onBack={onBack} />
      <p className="mt-8 text-sm text-white/65">
        {project.meta}
        {project.period && ` · ${project.period}`}
      </p>
      <div className="mt-2">
        <PanelHeading {...heading}>{project.name}</PanelHeading>
      </div>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/90">{project.description}</p>
      {/* 코드를 먼저 보고 싶은 사람을 위해 GitHub 링크를 제목 아래에도 둔다 (맨 아래 링크 줄과 같은 주소) */}
      {github?.href && (
        <div className="mt-6">
          <ExternalLinkButton href={github.href} label={github.label} detail={github.status} />
        </div>
      )}

      <ChipList label="사용 기술" items={project.stack} />

      {screens.length > 0 && (
        <section className="mt-10" aria-label="화면">
          <ScreenShot screen={screens[0]} host={site?.status} />
          {screens.length > 1 && (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {screens.slice(1).map((s) => (
                <ScreenShot key={s.caption} screen={s} small />
              ))}
            </div>
          )}
        </section>
      )}

      <Block title="담당 범위">
        <div className="grid gap-4 sm:grid-cols-2">
          <RoleList title="내 담당" items={project.mine} />
          {project.team.length > 0 && <RoleList title="팀원 담당" items={project.team} muted />}
        </div>
      </Block>

      {project.cases.length > 0 && (
        <Block title="해결한 문제">
          <ol className="grid gap-4">
            {project.cases.map((c) => (
              <li key={c.title}>
                <CaseCard item={c} />
              </li>
            ))}
          </ol>
        </Block>
      )}

      {project.others.length > 0 && (
        <Block title={project.cases.length > 0 ? '그 밖에 한 일' : '한 일'}>
          <ul className="list-disc pl-5 leading-loose text-white/90">
            {project.others.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Block>
      )}

      {project.note && <p className="mt-10 text-sm text-white/60">{project.note}</p>}

      {project.links.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="링크">
          {project.links.map((link) => (
            <li key={link.label}>
              {link.href ? (
                <ExternalLinkButton href={link.href} label={link.label} detail={link.status} />
              ) : (
                <span className="inline-block rounded-full bg-white/10 px-3.5 py-2 text-sm">
                  <span className="font-bold">{link.label}</span> <span className="text-white/60">· {link.status}</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}

/** 브라우저 창 모양 틀에 넣은 화면 캡처. host가 있으면 주소창에 보여 준다. small은 아래 추가 화면용 */
function ScreenShot({ screen, host, small = false }: { screen: ProjectScreen; host?: string; small?: boolean }) {
  return (
    <figure>
      <div className="overflow-hidden rounded-xl bg-white/10 ring-1 ring-white/15">
        <div className={`flex items-center gap-3 ${small ? 'px-3 py-2' : 'px-4 py-2.5'}`} aria-hidden="true">
          <span className="flex gap-1.5">
            <span className={`${small ? 'size-2' : 'size-2.5'} rounded-full bg-white/25`} />
            <span className={`${small ? 'size-2' : 'size-2.5'} rounded-full bg-white/25`} />
            <span className={`${small ? 'size-2' : 'size-2.5'} rounded-full bg-white/25`} />
          </span>
          {host && <span className="min-w-0 truncate rounded-md bg-white/10 px-3 py-0.5 text-xs text-white/65">{host}</span>}
        </div>
        <img src={screen.src} width={screen.width} height={screen.height} alt={screen.alt} loading="lazy" className="block h-auto w-full" />
      </div>
      <figcaption className={`mt-2.5 text-white/65 ${small ? 'text-xs' : 'text-sm'}`}>{screen.caption}</figcaption>
    </figure>
  )
}

/** 새 탭에서 열리는 흰 알약 링크 버튼 */
function ExternalLinkButton({ href, label, detail }: { href: string; label: string; detail: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="group inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-ink transition duration-200 ease-snap hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/30 active:translate-y-0 active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white"
    >
      {label}
      <span className="font-medium text-muted">{detail}</span>
      <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
        ↗
      </span>
      <span className="sr-only">(새 탭에서 열림)</span>
    </a>
  )
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="mb-4 text-xl font-bold tracking-tight">{title}</h2>
      {children}
    </section>
  )
}

function ChipList({ label, items }: { label: string; items: string[] }) {
  return (
    <ul className="mt-6 flex flex-wrap gap-1.5" aria-label={label}>
      {items.map((item) => (
        <li key={item} className="rounded-full bg-white/10 px-3 py-1.5 text-sm">
          {item}
        </li>
      ))}
    </ul>
  )
}

function RoleList({ title, items, muted = false }: { title: string; items: string[]; muted?: boolean }) {
  return (
    <div className={`rounded-2xl p-5 ring-1 ${muted ? 'ring-white/10' : 'bg-white/5 ring-white/15'}`}>
      <h3 className={`text-sm font-bold ${muted ? 'text-white/60' : 'text-white'}`}>{title}</h3>
      <ul className={`mt-2 list-disc pl-5 leading-relaxed ${muted ? 'text-white/60' : 'text-white/90'}`}>
        {items.map((item) => (
          <li key={item} className="mt-1">
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}

function CaseCard({ item }: { item: ProjectCase }) {
  const rows: [string, string | undefined][] = [
    ['문제', item.problem],
    ['원인', item.cause],
    ['해결', item.solution],
    ['결과', item.result],
  ]
  return (
    <article className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
      <p className="text-xs font-bold tracking-wide text-white/60">{item.area}</p>
      <h3 className="mt-1 text-lg font-bold">{item.title}</h3>
      <dl className="mt-4 grid gap-3 sm:grid-cols-[3.5rem_1fr]">
        {rows
          .filter((row): row is [string, string] => Boolean(row[1]))
          .map(([term, desc]) => (
            <div key={term} className="contents">
              <dt className="text-sm font-bold text-white/60 sm:pt-0.5">{term}</dt>
              <dd className="leading-relaxed text-white/90">{desc}</dd>
            </div>
          ))}
      </dl>
      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="키워드">
        {item.keywords.map((k) => (
          <li key={k} className="rounded-full bg-white/10 px-2.5 py-1 text-xs">
            {k}
          </li>
        ))}
      </ul>
    </article>
  )
}
