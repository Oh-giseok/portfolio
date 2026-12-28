import { describe, expect, it } from 'vitest'
import { projects } from '.'
import { stackLogos } from './stackLogos'

// projects.json의 기술 이름을 고쳤는데 로고 목록을 안 고치면 로고가 조용히 사라진다. 그런 경우 실패한다
describe('stackLogos', () => {
  const used = new Set(projects.flatMap((p) => p.stack))
  for (const name of Object.keys(stackLogos)) {
    it(`${name}: 어느 프로젝트의 사용 기술에 있다`, () => {
      expect(used).toContain(name)
    })
  }
})
