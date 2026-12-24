import { describe, expect, it } from 'vitest'
import { askChat, FALLBACK, parseAnswer } from './chat'

const reply = (status: number, body: unknown) =>
  (async () => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })) as typeof fetch

describe('parseAnswer', () => {
  it('답 끝의 근거 줄을 떼어 섹션 목록으로 바꾼다', () => {
    expect(parseAnswer('약 7년 동안 일했어요.\n\n근거: About, Portfolio')).toEqual({
      answer: '약 7년 동안 일했어요.',
      sources: ['About', 'Portfolio'],
    })
  })

  it('근거 줄이 없으면 답을 그대로 둔다', () => {
    expect(parseAnswer('포트폴리오에 관한 질문에만 답할 수 있어요')).toEqual({
      answer: '포트폴리오에 관한 질문에만 답할 수 있어요',
      sources: [],
    })
  })

  it('정해 둔 섹션 이름만 남긴다', () => {
    expect(parseAnswer('답\n근거: About, contact').sources).toEqual(['About'])
  })
})

describe('askChat', () => {
  it('성공하면 답과 근거를 돌려준다', async () => {
    const result = await askChat('경력은?', [], { url: 'http://api', fetcher: reply(200, { answer: '7년\n근거: About' }) })
    expect(result).toEqual({ ok: true, answer: '7년', sources: ['About'] })
  })

  it('한도 초과는 서버 문구를 쓰고 이메일 안내는 붙이지 않는다', async () => {
    const result = await askChat('경력은?', [], {
      url: 'http://api',
      fetcher: reply(429, { error: 'rate_limited', message: '잠시 뒤 다시 물어봐 주세요.' }),
    })
    expect(result).toEqual({ ok: false, message: '잠시 뒤 다시 물어봐 주세요.', email: false })
  })

  it('하루 한도와 AI 실패는 이메일을 함께 안내한다', async () => {
    const result = await askChat('경력은?', [], {
      url: 'http://api',
      fetcher: reply(429, { error: 'daily_limit', message: '오늘 질문 한도가 끝났어요.' }),
    })
    expect(result).toMatchObject({ ok: false, email: true })
  })

  it('서버에 닿지 못하면 기본 안내를 돌려준다', async () => {
    const fetcher = (async () => {
      throw new TypeError('Failed to fetch')
    }) as typeof fetch
    expect(await askChat('경력은?', [], { url: 'http://api', fetcher })).toEqual({ ok: false, message: FALLBACK, email: true })
  })

  it('주소가 없으면 요청하지 않고 기본 안내를 돌려준다', async () => {
    let called = false
    const fetcher = (async () => {
      called = true
      return new Response('{}')
    }) as typeof fetch
    expect(await askChat('경력은?', [], { url: '', fetcher })).toMatchObject({ ok: false, message: FALLBACK })
    expect(called).toBe(false)
  })
})
