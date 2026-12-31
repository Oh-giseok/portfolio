import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { profile } from '../data'
import { askChat, type Turn } from '../lib/chat'

/** 질문 글자 수 한도(AGENTS.md 5장 입력 길이 제한). 서버에서도 같은 한도로 다시 막는다 */
const MAX_LENGTH = 300

/** 이 시간보다 오래 걸리면 서버가 잠에서 깨는 중이라고 안내한다(무료 배포처의 콜드 스타트) */
const WAKING_AFTER_MS = 5000

type Message = {
  id: number
  from: 'visitor' | 'me'
  text: string
  /** 답의 근거 섹션(About, Skills, Portfolio) */
  sources?: string[]
  /** 실패 안내. 이메일을 함께 보여 줄지 */
  notice?: { email: boolean }
}

/**
 * "저에 대해 물어보세요" 챗봇. 오른쪽 아래 버튼을 누르면 대화창이 열린다.
 * 넓은 화면에서는 오른쪽 아래 패널, 좁은 화면에서는 화면 전체를 덮는다.
 *
 * 답은 백엔드 /api/chat(Gemini, docs/decisions.md D-08)이 만든다. 서버가 꺼졌거나 한도를 넘으면
 * 대화창 안에만 안내를 보여 주고, 사이트의 나머지 화면은 그대로 동작한다(docs/chatbot.md 5장).
 */
export function Chatbot() {
  const { chatbot, contact, name, nameEn } = profile
  const initials = nameEn.split(' ').map((word) => word[0]).join('')
  const email = contact.items.find((item) => item.href.startsWith('mailto:'))

  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const logEnd = useRef<HTMLLIElement>(null)
  const nextId = useRef(1)
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [pending, setPending] = useState<'idle' | 'thinking' | 'waking'>('idle')

  useEffect(() => {
    if (open) {
      dialog.current?.showModal()
      // 터치 기기에서는 입력창 대신 대화창에 포커스를 둔다. 입력창이면 키보드가 올라와 첫인사와 추천 질문을 가린다.
      if (window.matchMedia?.('(pointer: fine)').matches) input.current?.focus()
      else dialog.current?.focus()
    } else {
      dialog.current?.close()
    }
  }, [open])

  // 새 말풍선이 생기면 맨 아래로 내린다
  useEffect(() => {
    logEnd.current?.scrollIntoView({ block: 'end' })
  }, [messages])

  // 기다리는 중 표시가 생기면 그것도 보이게 내린다
  useEffect(() => {
    if (pending !== 'idle') logEnd.current?.scrollIntoView({ block: 'end' })
  }, [pending])

  const add = (message: Omit<Message, 'id'>) => {
    const id = nextId.current++
    setMessages((prev) => [...prev, { ...message, id }])
  }

  const ask = async (question: string) => {
    const text = question.trim().slice(0, MAX_LENGTH)
    if (!text || pending !== 'idle') return
    // 이어 묻기용 최근 대화. 실패 안내는 대화가 아니므로 빼고 보낸다
    const history: Turn[] = messages
      .filter((message) => !message.notice)
      .slice(-6)
      .map((message) => ({ role: message.from === 'visitor' ? 'user' : 'assistant', content: message.text }))
    add({ from: 'visitor', text })
    setDraft('')
    setPending('thinking')
    const waking = window.setTimeout(() => setPending('waking'), WAKING_AFTER_MS)
    const result = await askChat(text, history)
    window.clearTimeout(waking)
    setPending('idle')
    if (result.ok) add({ from: 'me', text: result.answer, sources: result.sources })
    else add({ from: 'me', text: result.message, notice: { email: result.email } })
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    ask(draft)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="fixed right-4 bottom-5 z-30 cursor-pointer rounded-full bg-ink px-4.5 py-3.5 text-sm font-bold text-white shadow-xl shadow-ink/25 transition duration-200 ease-snap hover:-translate-y-0.5 active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent sm:right-5 sm:bottom-6"
      >
        저에 대해 물어보세요
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="chatbot-title"
        tabIndex={-1}
        onClose={() => setOpen(false)}
        // 바깥(어두운 배경)을 누르면 닫는다
        onClick={(event) => event.target === event.currentTarget && setOpen(false)}
        className="fixed inset-0 m-0 h-dvh outline-none max-h-none w-full max-w-none flex-col overflow-hidden bg-surface text-ink open:flex backdrop:bg-ink/20 sm:inset-auto sm:right-5 sm:bottom-5 sm:h-[min(48rem,calc(100dvh-2.5rem))] sm:w-105 sm:rounded-3xl sm:shadow-2xl sm:shadow-ink/25"
      >
        <header className="flex items-center gap-2.5 border-b border-line px-4.5 py-4">
          <Avatar initials={initials} />
          <div className="min-w-0">
            <h2 id="chatbot-title" className="font-bold">
              {chatbot.title}
            </h2>
            <p className="text-xs text-muted">{chatbot.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="대화창 닫기"
            className="ml-auto grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-muted ring-1 ring-line transition-colors hover:text-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </header>

        <ol role="log" aria-label="대화 내용" className="flex flex-1 flex-col gap-2.5 overflow-y-auto bg-sky-top px-4 pt-4 pb-2 text-sm">
          <Bubble from="me" name={name} initials={initials}>
            {chatbot.greeting}
          </Bubble>
          <li className="ml-10 flex flex-wrap gap-1.5">
            {chatbot.suggestions.map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => ask(question)}
                className="cursor-pointer rounded-full bg-surface px-3 py-1.5 text-xs font-bold ring-1 ring-line transition-colors hover:text-accent hover:ring-accent/40 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
              >
                {question}
              </button>
            ))}
          </li>
          {messages.map((message, index) => (
            <Bubble
              key={message.id}
              from={message.from}
              name={name}
              initials={initials}
              continued={message.from === 'me' && messages[index - 1]?.from === 'me'}
            >
              <span className="whitespace-pre-line">{message.text}</span>
              {message.sources && message.sources.length > 0 && (
                <span className="mt-2 block">
                  <span className="rounded-full bg-accent/10 px-2.5 py-1 text-xs font-bold text-accent-strong">
                    근거 · {message.sources.join(', ')}
                  </span>
                </span>
              )}
              {message.notice?.email && email && (
                <a href={email.href} className="mt-1.5 block font-bold text-accent underline-offset-4 hover:underline">
                  {email.value}
                </a>
              )}
            </Bubble>
          ))}
          {pending !== 'idle' && (
            <Bubble from="me" name={name} initials={initials} continued={false}>
              <span className="text-muted">{pending === 'waking' ? chatbot.waking : chatbot.thinking}</span>
            </Bubble>
          )}
          <li ref={logEnd} aria-hidden="true" />
        </ol>

        <form onSubmit={submit} className="border-t border-line px-3.5 pt-2.5 pb-3">
          <div className="flex items-center gap-2 rounded-full py-1.5 pr-1.5 pl-4 ring-1 ring-line focus-within:ring-2 focus-within:ring-accent">
            <label htmlFor="chatbot-input" className="sr-only">
              질문
            </label>
            <input
              ref={input}
              id="chatbot-input"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={MAX_LENGTH}
              placeholder="질문을 입력하세요"
              autoComplete="off"
              // iOS Safari는 16px보다 작은 입력창에 포커스가 가면 화면을 확대하므로, 좁은 화면에서는 16px로 둔다
              className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-subtle sm:text-sm"
            />
            <button
              type="submit"
              disabled={!draft.trim() || pending !== 'idle'}
              aria-label="보내기"
              className="grid size-8.5 shrink-0 cursor-pointer place-items-center rounded-full bg-ink text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span aria-hidden="true">↑</span>
            </button>
          </div>
          <p className="mt-1.5 flex justify-between gap-3 px-1 text-[0.6875rem] leading-snug text-subtle">
            <span>{chatbot.note}</span>
            <span aria-live="polite" className="shrink-0 whitespace-nowrap">
              {draft.length} / {MAX_LENGTH}
            </span>
          </p>
        </form>
      </dialog>
    </>
  )
}

function Avatar({ initials, hidden = false }: { initials: string; hidden?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`grid size-8 shrink-0 place-items-center rounded-full font-mono text-[0.625rem] font-bold ${hidden ? 'invisible' : 'bg-ink text-white'}`}
    >
      {initials}
    </span>
  )
}

/** 말풍선. 방문자 질문은 오른쪽 파란 풍선, 내 답은 왼쪽 회색 풍선(연락처 카드와 같은 모양) */
function Bubble({
  from,
  name,
  initials,
  continued = false,
  children,
}: {
  from: 'visitor' | 'me'
  name: string
  initials: string
  continued?: boolean
  children: ReactNode
}) {
  if (from === 'visitor') {
    return (
      <li className="flex justify-end">
        <p className="max-w-[80%] rounded-2xl rounded-tr-md bg-accent px-3.5 py-2.5 font-bold break-words text-white">
          <span className="sr-only">방문자: </span>
          {children}
        </p>
      </li>
    )
  }
  return (
    <li className="flex items-start gap-2">
      <Avatar initials={initials} hidden={continued} />
      <div className={`max-w-[85%] rounded-2xl bg-page px-3.5 py-2.5 leading-relaxed ${continued ? '' : 'rounded-tl-md'}`}>
        <span className="sr-only">{name}: </span>
        {children}
      </div>
    </li>
  )
}
