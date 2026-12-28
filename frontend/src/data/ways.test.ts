import { describe, expect, it } from 'vitest'
import { findProject, profile } from '.'

// '일하는 방식'의 근거 링크가 없는 프로젝트를 가리키면 링크가 조용히 사라진다. 그런 경우 실패한다
describe('about.ways', () => {
  for (const way of profile.about.ways) {
    it(`"${way.title}"의 근거 프로젝트가 모두 있다`, () => {
      expect(way.projects.length).toBeGreaterThan(0)
      for (const slug of way.projects) expect(findProject(slug)).toBeDefined()
    })
  }
})
