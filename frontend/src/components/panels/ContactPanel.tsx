import { useEffect, useState } from 'react'
import { profile } from '../../data'
import { Lead, PanelHeading, type PanelProps } from '../PanelParts'

type ContactItem = (typeof profile.contact.items)[number]

/**
 * Contact. 가장 먼저 쓰일 이메일을 제목처럼 크게 두고 메일 보내기·주소 복사 버튼을 붙인다.
 * 나머지 연락처(전화, GitHub, 이력서)는 그 아래 한 줄에 나란히 둔다.
 */
export function ContactPanel(props: PanelProps) {
  const { contact } = profile
  const email = contact.items.find((item) => item.href.startsWith('mailto:'))
  const others = contact.items.filter((item) => item !== email)
  return (
    <>
      <PanelHeading {...props}>{contact.title}</PanelHeading>
      <Lead>{contact.lead}</Lead>

      {email && <EmailHero item={email} />}

      <ul className="mt-14 grid border-t border-line sm:grid-cols-3">
        {others.map((item) => (
          <li key={item.label} className="border-b border-line py-5 sm:border-b-0 sm:pr-6">
            <OtherContact item={item} />
          </li>
        ))}
      </ul>
    </>
  )
}

/** 크게 보이는 이메일 주소와 버튼 두 개. 복사 결과는 화면 읽기 프로그램에도 알린다 */
function EmailHero({ item }: { item: ContactItem }) {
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
    <div className="mt-12">
      <p className="text-sm font-bold text-muted">{item.label}</p>
      <a
        href={item.href}
        className="mt-2 inline-block text-3xl font-extrabold tracking-tight break-all text-ink underline-offset-8 transition-colors hover:text-accent hover:underline focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ink sm:text-5xl lg:text-6xl"
      >
        {item.value}
      </a>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <a
          href={item.href}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition duration-200 ease-snap hover:-translate-y-0.5 hover:shadow-lg hover:shadow-ink/20 active:translate-y-0 active:scale-95 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
        >
          메일 보내기 <span aria-hidden="true">↗</span>
        </a>
        <button
          type="button"
          onClick={copy}
          className="inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-ink ring-1 ring-line transition-colors duration-200 hover:bg-page focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
        >
          {copied === 'done' ? '복사했어요 ✓' : '주소 복사'}
        </button>
        <span role="status" className="text-sm text-muted">
          {copied === 'fail' ? '복사하지 못했어요. 주소를 직접 선택해 주세요.' : ''}
          <span className="sr-only">{copied === 'done' ? '이메일 주소를 복사했습니다.' : ''}</span>
        </span>
      </div>
    </div>
  )
}

/** 아래 줄의 연락처 하나. 주소가 없으면(이력서 등) 상태만 흐리게 보여 준다 */
function OtherContact({ item }: { item: ContactItem }) {
  if (!item.href) {
    return (
      <>
        <p className="text-sm font-bold text-muted">{item.label}</p>
        <p className="mt-1.5 text-lg font-bold text-muted">{item.status}</p>
      </>
    )
  }
  const external = item.href.startsWith('http')
  return (
    <>
      <p className="text-sm font-bold text-muted">{item.label}</p>
      <a
        href={item.href}
        {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
        className="group mt-1.5 inline-flex items-center gap-1.5 text-lg font-bold break-all text-ink underline-offset-4 hover:text-accent hover:underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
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
    </>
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
