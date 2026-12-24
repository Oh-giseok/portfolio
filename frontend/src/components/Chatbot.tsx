import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { profile } from '../data'

/** 질문 글자 수 한도(AGENTS.md 5장 입력 길이 제한). 서버에서도 같은 한도로 다시 막는다 */
const MAX_LENGTH = 300

type Message = { id: number; from: 'visitor' | 'me'; text: string; notice?: boolean }

/**
 * "저에 대해 물어보세요" 챗봇. 오른쪽 아래 버튼을 누르면 대화창이 열린다.
 * 넓은 화면에서는 오른쪽 아래 패널, 좁은 화면에서는 화면 전체를 덮는다.
 *
 * 답변(백엔드 /api/chat)은 아직 만들지 않았다(미구현). 지금은 질문을 보내면 연결 전이라는 안내만 보여 준다.
 * AI는 Gemini API로 정했다(D-08). 배포처(D-02)와 하루 사용 한도(D-09)를 정한 뒤 연결한다(docs/decisions.md).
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

  useEffect(() => {
    if (open) {
      dialog.current?.showModal()
      input.current?.focus()
    } else {
      dialog.current?.close()
    }
  }, [open])

  // 새 말풍선이 생기면 맨 아래로 내린다
  useEffect(() => {
    logEnd.current?.scrollIntoView({ block: 'end' })
  }, [messages])

  const ask = (question: string) => {
    const text = question.trim().slice(0, MAX_LENGTH)
    if (!text) return
    const id = nextId.current
    nextId.current += 2
    setMessages((prev) => [
      ...prev,
      { id, from: 'visitor', text },
      { id: id + 1, from: 'me', text: chatbot.unavailable, notice: true },
    ])
    setDraft('')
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
        onClose={() => setOpen(false)}
        // 바깥(어두운 배경)을 누르면 닫는다
        onClick={(event) => event.target === event.currentTarget && setOpen(false)}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none flex-col overflow-hidden bg-surface text-ink open:flex backdrop:bg-ink/20 sm:inset-auto sm:right-5 sm:bottom-5 sm:h-[min(48rem,calc(100dvh-2.5rem))] sm:w-105 sm:rounded-3xl sm:shadow-2xl sm:shadow-ink/25"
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
              {message.text}
              {message.notice && email && (
                <a href={email.href} className="mt-1.5 block font-bold text-accent underline-offset-4 hover:underline">
                  {email.value}
                </a>
              )}
            </Bubble>
          ))}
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
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-subtle"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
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
