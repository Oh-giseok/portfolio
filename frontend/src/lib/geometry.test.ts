import { describe, expect, it } from 'vitest'
import { centerInside } from './geometry'

const slot = { left: 100, top: 100, width: 200, height: 60 }

describe('centerInside', () => {
  it('중심이 칸 안이면 true', () => {
    expect(centerInside({ left: 150, top: 110, width: 40, height: 40 }, slot)).toBe(true)
  })

  it('중심이 칸 밖이면 false', () => {
    expect(centerInside({ left: 0, top: 0, width: 40, height: 40 }, slot)).toBe(false)
  })

  it('여유(pad) 안쪽이면 true', () => {
    const justOutside = { left: 300, top: 110, width: 20, height: 20 } // 중심 x = 310
    expect(centerInside(justOutside, slot)).toBe(false)
    expect(centerInside(justOutside, slot, 24)).toBe(true)
  })
})
