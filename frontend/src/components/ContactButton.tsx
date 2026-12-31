import { useEffect, useRef, useState } from 'react'
import { profile } from '../data'
import { ContactConversation } from './ContactConversation'

/**
 * 오른쪽 아래 챗봇 버튼 바로 위의 Contact 버튼. 누르면 연락 창이 열린다.
 * 넓은 화면에서는 오른쪽 아래 작은 창, 좁은 화면에서는 아래에서 올라오는 창이다.
 * 어느 화면(목록, 섹션, 프로젝트 상세)에서든 연락처를 바로 볼 수 있게 한다.
 * 백엔드를 쓰지 않으므로 챗봇과 따로 두어, 챗봇에 문제가 생겨도 이 창은 그대로 열린다.
 */
export function ContactButton() {
  const { contact } = profile
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (open) {
      dialog.current?.showModal()
      // 첫 버튼(닫기)이 아니라 창 자체에 포커스를 둔다. 열자마자 닫기 버튼에 테두리가 생기지 않고, Tab을 누르면 창 안의 버튼으로 이동한다
      dialog.current?.focus()
    } else {
      dialog.current?.close()
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        // 챗봇 버튼(높이 3rem) 위에 0.5rem 간격을 두고 놓는다
        className="fixed right-4 bottom-19 z-30 cursor-pointer rounded-full bg-surface px-4.5 py-2.5 text-sm font-bold text-ink shadow-lg ring-1 shadow-ink/15 ring-line transition duration-200 ease-snap hover:-translate-y-0.5 active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-accent sm:right-5 sm:bottom-20"
      >
        Contact
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="contact-dialog-title"
        tabIndex={-1}
        onClose={() => setOpen(false)}
        // 바깥(어두운 배경)을 누르면 닫는다
        onClick={(event) => event.target === event.currentTarget && setOpen(false)}
        className="fixed inset-x-0 top-auto bottom-0 m-0 max-h-[85dvh] outline-none w-full max-w-none flex-col overflow-hidden rounded-t-3xl bg-surface text-ink shadow-2xl shadow-ink/25 open:flex backdrop:bg-ink/20 sm:inset-auto sm:right-5 sm:bottom-5 sm:w-105 sm:rounded-3xl"
      >
        <header className="flex items-start gap-3 border-b border-line px-5 py-4">
          <div className="min-w-0">
            <p className="font-mono text-xs font-bold text-accent">Contact</p>
            <h2 id="contact-dialog-title" className="mt-1 text-lg leading-tight font-extrabold tracking-tight">
              {contact.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/80">{contact.lead}</p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="연락 창 닫기"
            className="ml-auto grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-muted ring-1 ring-line transition-colors hover:text-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
          >
            <span aria-hidden="true">✕</span>
          </button>
        </header>
        <div className="overflow-y-auto px-5 py-5">
          <ContactConversation />
        </div>
      </dialog>
    </>
  )
}
