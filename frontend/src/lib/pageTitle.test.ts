import { describe, expect, it } from 'vitest'
import { BASE_TITLE, pageTitle } from './pageTitle'

describe('pageTitle', () => {
  it('메인 격자는 기본 제목', () => {
    expect(pageTitle({ section: null, project: null })).toBe(BASE_TITLE)
  })

  it('섹션은 섹션 이름을 앞에 둔다', () => {
    expect(pageTitle({ section: 'about', project: null })).toBe('About · 오기석')
  })

  it('프로젝트 상세는 프로젝트 이름까지 넣는다', () => {
    expect(pageTitle({ section: 'portfolio', project: 'gem' })).toBe('GEM · Portfolio · 오기석')
  })

  it('없는 프로젝트는 섹션 제목만 쓴다', () => {
    expect(pageTitle({ section: 'portfolio', project: 'nope' })).toBe('Portfolio · 오기석')
  })
})
