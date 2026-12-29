import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { projects } from '../../data'
import { PortfolioPanel } from './PortfolioPanel'

const render = (project: string | null) =>
  renderToStaticMarkup(
    <PortfolioPanel headingId="h" headingRef={null} project={project} onOpenProject={() => {}} />,
  )

describe('PortfolioPanel', () => {
  it('목록: 퍼블리싱 실무가 맨 앞에 온다', () => {
    expect(projects[0].slug).toBe('publishing')
    const first = render(null).match(/href="\/portfolio\/([a-z0-9-]+)"/)?.[1]
    expect(first).toBe('publishing')
  })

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

  it('목록: 카드마다 팀 규모와 내 담당 범위가 보인다', () => {
    const html = render(null)
    for (const p of projects) {
      expect(p.role.trim()).not.toBe('')
      expect(html).toContain(p.meta)
      expect(html).toContain(p.role)
    }
  })

  it('퍼블리싱 실무 상세에 패션플러스·모다아울렛 사이트 링크가 있다', () => {
    const html = render('publishing')
    expect(html).toContain('href="https://www.fashionplus.co.kr"')
    expect(html).toContain('href="https://www.modaoutlet.com"')
  })

  it('없는 프로젝트 주소는 안내와 목록 링크를 보여 준다', () => {
    const html = render('nope')
    expect(html).toContain('없는 프로젝트')
    expect(html).toContain('href="/portfolio"')
  })

  it('href가 있는 링크는 새 탭으로 열리는 링크가 된다', () => {
    for (const p of projects.filter((p) => p.slug)) {
      const html = render(p.slug)
      for (const link of p.links.filter((l) => l.href)) {
        expect(html).toContain(`href="${link.href}" target="_blank" rel="noreferrer"`)
      }
      // GitHub 링크는 제목 아래 한 곳에만 있다 (맨 아래에서 반복하지 않는다)
      const github = p.links.find((l) => l.label === 'GitHub' && l.href)
      if (github) expect(html.split(`href="${github.href}"`).length - 1).toBe(1)
    }
  })

  it('팀 프로젝트는 팀원 담당을 따로 보여 준다', () => {
    for (const p of projects.filter((p) => p.slug && p.team.length > 0)) {
      expect(render(p.slug)).toContain('팀원 담당')
    }
  })
})
