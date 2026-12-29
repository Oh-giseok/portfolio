import { describe, expect, it } from 'vitest'
import { projects } from '../data'
import { PORTFOLIO_DECK } from './sections'

describe('Portfolio 타일', () => {
  it('퍼블리싱 실무를 첫 장으로 보여 준다', () => {
    expect(PORTFOLIO_DECK[0]).toBe('publishing')
  })

  it('보여 줄 프로젝트는 모두 실제로 있는 프로젝트다', () => {
    for (const slug of PORTFOLIO_DECK) expect(projects.some((p) => p.slug === slug)).toBe(true)
  })
})
