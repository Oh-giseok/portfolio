import { describe, expect, it } from 'vitest'
import { parsePath, pathFor } from './routes'

describe('parsePath', () => {
  it('메인 주소는 격자', () => {
    expect(parsePath('/')).toEqual({ section: null, project: null })
    expect(parsePath('')).toEqual({ section: null, project: null })
  })

  it('섹션 주소를 읽는다 (끝 슬래시 허용)', () => {
    expect(parsePath('/about')).toEqual({ section: 'about', project: null })
    expect(parsePath('/portfolio/')).toEqual({ section: 'portfolio', project: null })
  })

  it('합치기 전 섹션 주소는 About으로 본다', () => {
    expect(parsePath('/experience')).toEqual({ section: 'about', project: null })
    expect(parsePath('/contact/')).toEqual({ section: 'about', project: null })
  })

  it('모르는 주소는 격자로 본다', () => {
    expect(parsePath('/unknown').section).toBeNull()
    expect(parsePath('/About').section).toBeNull()
  })

  it('프로젝트 상세 주소를 읽는다', () => {
    expect(parsePath('/portfolio/eatlog')).toEqual({ section: 'portfolio', project: 'eatlog' })
    expect(parsePath('/portfolio/portfolio-site/')).toEqual({ section: 'portfolio', project: 'portfolio-site' })
  })

  it('portfolio가 아니거나 형식이 다른 하위 주소는 무시한다', () => {
    expect(parsePath('/about/eatlog')).toEqual({ section: 'about', project: null })
    expect(parsePath('/portfolio/Eat%20log')).toEqual({ section: 'portfolio', project: null })
  })
})

describe('pathFor', () => {
  it('주소와 해석이 서로 맞는다', () => {
    expect(pathFor(null)).toBe('/')
    expect(pathFor('skills')).toBe('/skills')
    expect(pathFor('portfolio', 'gem')).toBe('/portfolio/gem')
    expect(pathFor('about', 'gem')).toBe('/about')
    expect(parsePath(pathFor('portfolio', 'story'))).toEqual({ section: 'portfolio', project: 'story' })
  })
})
