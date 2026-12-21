import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { projects } from '../../data'
import { PortfolioPanel } from './PortfolioPanel'

const render = (project: string | null) =>
  renderToStaticMarkup(
    <PortfolioPanel headingId="h" headingRef={null} project={project} onOpenProject={() => {}} />,
  )

describe('PortfolioPanel', () => {
  it('목록: 상세가 있는 프로젝트만 링크가 된다', () => {
    const html = render(null)
    for (const p of projects) {
      expect(html).toContain(p.name)
      if (p.slug) expect(html).toContain(`href="/portfolio/${p.slug}"`)
    }
    expect(html.match(/href="\/portfolio\//g)?.length).toBe(projects.filter((p) => p.slug).length)
  })

  it.each(projects.filter((p) => p.slug).map((p) => [p.slug, p] as const))('상세: %s', (slug, p) => {
    const html = render(slug)
    expect(html).toContain(p.name)
    expect(html).toContain('내 담당')
    for (const c of p.cases) expect(html).toContain(c.title)
    expect(html).toContain('href="/portfolio"') // 목록으로 돌아가는 링크
  })

  it('없는 프로젝트 주소는 안내와 목록 링크를 보여 준다', () => {
    const html = render('nope')
    expect(html).toContain('없는 프로젝트')
    expect(html).toContain('href="/portfolio"')
  })

  it('팀 프로젝트는 팀원 담당을 따로 보여 준다', () => {
    for (const p of projects.filter((p) => p.slug && p.team.length > 0)) {
      expect(render(p.slug)).toContain('팀원 담당')
    }
  })
})
