// 챗봇 백엔드(/api/chat) 호출. 응답 형식은 backend/app/chat.py, 안내 문구 기준은 docs/chatbot.md 5장.

/** 백엔드 주소. 개발 중에는 로컬 서버, 배포에서는 VITE_CHAT_API_URL(D-02에서 정함). 비어 있으면 챗봇이 꺼진 상태다 */
export const CHAT_API_URL: string =
  import.meta.env.VITE_CHAT_API_URL || (import.meta.env.DEV ? 'http://localhost:8000' : '')

export type Turn = { role: 'user' | 'assistant'; content: string }

export type ChatResult =
  | { ok: true; answer: string; sources: string[] }
  /** email: 이메일 안내를 함께 보여 줄지 */
  | { ok: false; message: string; email: boolean }

export const FALLBACK = '지금은 답할 수 없어요. 궁금한 점은 이메일로 물어봐 주세요.'

const SOURCE_LINE = /\n?\s*근거:\s*([^\n]+)\s*$/
const SECTIONS = ['About', 'Skills', 'Portfolio']

/** 답 끝의 "근거: About, Portfolio" 줄을 떼어 섹션 이름 목록으로 돌려준다 */
export function parseAnswer(raw: string): { answer: string; sources: string[] } {
  const match = raw.match(SOURCE_LINE)
  if (!match) return { answer: raw.trim(), sources: [] }
  const sources = match[1]
    .split(',')
    .map((name) => name.trim())
    .filter((name) => SECTIONS.includes(name))
  return { answer: raw.slice(0, match.index).trim(), sources }
}

/** 질문을 보내고 결과를 돌려준다. 네트워크 오류와 시간 초과도 안내 문구로 바꿔 화면이 멈추지 않게 한다 */
export async function askChat(
  question: string,
  history: Turn[],
  { url = CHAT_API_URL, timeoutMs = 30_000, fetcher = fetch }: { url?: string; timeoutMs?: number; fetcher?: typeof fetch } = {},
): Promise<ChatResult> {
  if (!url) return { ok: false, message: FALLBACK, email: true }
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetcher(`${url}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, history }),
      signal: controller.signal,
    })
    const body = (await response.json().catch(() => null)) as { answer?: string; error?: string; message?: string } | null
    if (response.ok && body?.answer) return { ok: true, ...parseAnswer(body.answer) }
    const message = body?.message ?? FALLBACK
    // 잠시 뒤 다시 물으면 되는 경우(rate_limited)와 형식 오류(invalid)는 이메일 안내가 필요 없다
    const email = body?.error !== 'rate_limited' && body?.error !== 'invalid'
    return { ok: false, message, email }
  } catch {
    return { ok: false, message: FALLBACK, email: true }
  } finally {
    clearTimeout(timer)
  }
}
