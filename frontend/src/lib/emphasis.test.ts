import { describe, expect, it } from 'vitest'
import { splitEmphasis } from './emphasis'

describe('splitEmphasis', () => {
  it('강조 표시가 없으면 한 조각', () => {
    expect(splitEmphasis('그냥 문장')).toEqual([{ text: '그냥 문장', strong: false }])
  })

  it('강조 부분만 strong으로 나눈다', () => {
    expect(splitEmphasis('앞 **강조** 뒤')).toEqual([
      { text: '앞 ', strong: false },
      { text: '강조', strong: true },
      { text: ' 뒤', strong: false },
    ])
  })

  it('닫히지 않은 표시는 글자 그대로 둔다', () => {
    expect(splitEmphasis('**열기만')).toEqual([{ text: '**열기만', strong: false }])
  })
})
