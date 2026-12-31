import { useEffect, useState, type ReactNode } from 'react'
import { profile } from '../data'

type ContactItem = (typeof profile.contact.items)[number]

/**
 * 연락처. 메인 격자 아래에만 둔다(docs/decisions.md D-06에서 Contact 섹션을 합침).
 * 미리 쓴 대화처럼 보이게 꾸민 카드다. 실제 챗봇이 아니므로 모든 정보와 버튼이 처음부터 보이고,
 * 백엔드가 꺼져 있어도 그대로 동작한다. 넓은 카드에서는 왼쪽에 제목, 오른쪽에 대화를 둔다.
 */
export function ContactFooter() {
  const { contact, name, nameEn } = profile
  // 프로필 동그라미에 넣을 영문 이니셜 (OH GISEOK → OG)
  const initials = nameEn.split(' ').map((word) => word[0]).join('')
  const email = contact.items.find((item) => item.href.startsWith('mailto:'))
  const others = contact.items.filter((item) => item !== email)
  return (
    <footer aria-labelledby="contact-heading" className="@container rounded-3xl bg-surface p-6 text-ink ring-1 ring-line sm:p-8 lg:p-10">
      <div className="@3xl:grid @3xl:grid-cols-5 @3xl:items-center @3xl:gap-12">
        <div className="@3xl:col-span-2">
          <p className="font-mono text-xs font-bold text-accent">Contact</p>
          <h2 id="contact-heading" className="mt-1.5 text-2xl leading-tight font-extrabold tracking-tight sm:text-3xl">
            {contact.title}
          </h2>
          <p className="mt-3 leading-relaxed text-ink/80">{contact.lead}</p>
        </div>

        <ol className="mt-8 flex flex-col gap-2 text-sm @3xl:col-span-3 @3xl:mt-0" aria-label="연락 방법 안내 대화">
          <Bubble from="visitor">{contact.question}</Bubble>
          <Bubble from="me" name={name} initials={initials}>
            {contact.answer}
          </Bubble>
          {email && (
            <Bubble from="me" name={name} continued>
              <EmailMessage item={email} />
            </Bubble>
          )}
          <Bubble from="me" name={name} continued>
            <p className="text-xs text-muted">다른 방법도 있어요.</p>
            <ul className="mt-1.5 flex flex-col gap-1">
              {others.map((item) => (
                <li key={item.label}>
                  <OtherContact item={item} />
                </li>
              ))}
            </ul>
          </Bubble>
        </ol>
      </div>
    </footer>
  )
}

/**
 * 말풍선 하나. 방문자 질문은 오른쪽 파란 풍선, 내 답은 왼쪽 회색 풍선이다.
 * 같은 사람이 이어서 말하면(continued) 프로필 동그라미를 비워 두어 한 묶음으로 보이게 한다.
 */
function Bubble({
  from,
  name,
  initials,
  continued = false,
  children,
}: {
  from: 'visitor' | 'me'
  name?: string
  initials?: string
  continued?: boolean
  children: ReactNode
}) {
  if (from === 'visitor') {
    return (
      <li className="flex justify-end">
        <p className="max-w-[85%] rounded-2xl rounded-tr-md bg-accent px-3.5 py-2.5 font-bold text-white">
          <span className="sr-only">방문자: </span>
          {children}
        </p>
      </li>
    )
  }
  return (
    <li className="flex items-start gap-2">
      <span
        aria-hidden="true"
        className={`grid size-8 shrink-0 place-items-center rounded-full font-mono text-[0.625rem] font-bold ${continued ? 'invisible' : 'bg-ink text-white'}`}
      >
        {initials}
      </span>
      <div className="max-w-[85%] min-w-0">
        {!continued && (
          <p aria-hidden="true" className="mb-1 text-xs font-bold text-muted">
            {name}
          </p>
        )}
        <div className={`rounded-2xl bg-page px-3.5 py-2.5 ${continued ? '' : 'rounded-tl-md'}`}>
          <span className="sr-only">{name}: </span>
          {children}
        </div>
      </div>
    </li>
  )
}

/** 이메일 주소와 버튼 두 개. 복사 결과는 화면 읽기 프로그램에도 알린다 */
function EmailMessage({ item }: { item: ContactItem }) {
  const [copied, setCopied] = useState<'idle' | 'done' | 'fail'>('idle')

  useEffect(() => {
    if (copied === 'idle') return
    const timer = window.setTimeout(() => setCopied('idle'), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(item.value)
      setCopied('done')
    } catch {
      // 클립보드 API를 못 쓰는 환경(권한 거부, https가 아닌 주소)에서는 예전 복사 명령으로 한 번 더 시도한다
      setCopied(copyWithCommand(item.value) ? 'done' : 'fail')
    }
  }

  return (
    <>
      <p className="text-xs text-muted">{item.label}</p>
      <a
        href={item.href}
        className="mt-0.5 inline-block text-lg font-extrabold tracking-tight break-all text-ink underline-offset-4 transition-colors hover:text-accent hover:underline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink @lg:text-xl"
      >
        {item.value}
      </a>
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <a
          href={item.href}
          className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-1.5 text-xs font-bold text-white transition duration-200 ease-snap hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink/20 active:translate-y-0 active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
        >
          메일 보내기 <span aria-hidden="true">↗</span>
        </a>
        <button
          type="button"
          onClick={copy}
          className="inline-flex cursor-pointer items-center rounded-full bg-surface px-3.5 py-1.5 text-xs font-bold text-ink ring-1 ring-line transition-colors duration-200 hover:ring-accent/40 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
        >
          {copied === 'done' ? '복사했어요 ✓' : '주소 복사'}
        </button>
        <span role="status" className="text-xs text-muted">
          {copied === 'fail' ? '복사하지 못했어요. 주소를 직접 선택해 주세요.' : ''}
          <span className="sr-only">{copied === 'done' ? '이메일 주소를 복사했습니다.' : ''}</span>
        </span>
      </div>
    </>
  )
}

/** 다른 연락 방법 한 줄. 주소가 없으면(이력서 등) 상태만 흐리게 보여 준다 */
function OtherContact({ item }: { item: ContactItem }) {
  const label = <span className="inline-block w-16 shrink-0 text-xs text-muted">{item.label}</span>
  if (!item.href) {
    return (
      <p className="flex items-baseline font-bold text-muted">
        {label}
        {item.status}
      </p>
    )
  }
  // 다른 사이트와 이력서 PDF는 새 탭에서 연다
  const external = item.href.startsWith('http') || item.href.endsWith('.pdf')
  return (
    <p className="flex items-baseline">
      {label}
      <a
        href={item.href}
        {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
        className="group inline-flex min-w-0 items-center gap-1 font-bold break-all text-ink underline-offset-4 hover:text-accent hover:underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
      >
        {item.value}
        {external && (
          <>
            <span aria-hidden="true" className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              ↗
            </span>
            <span className="sr-only"> (새 탭에서 열림)</span>
          </>
        )}
      </a>
    </p>
  )
}

/** 숨긴 입력칸에 글자를 넣고 선택해 복사 명령을 실행한다. 성공 여부를 돌려준다 */
function copyWithCommand(text: string) {
  const field = document.createElement('textarea')
  field.value = text
  field.setAttribute('readonly', '')
  field.style.position = 'fixed'
  field.style.opacity = '0'
  document.body.append(field)
  field.select()
  try {
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    field.remove()
  }
}
