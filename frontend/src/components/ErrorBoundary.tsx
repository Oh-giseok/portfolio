import { Component, type ErrorInfo, type ReactNode } from 'react'
import { profile } from '../data'

type Props = {
  children: ReactNode
  /** 오류가 났을 때 대신 그릴 화면. 없으면 페이지 전체 안내(PageError)를 보여 준다 */
  fallback?: ReactNode
}

/**
 * 화면을 그리다 오류가 나면 하얀 화면 대신 안내를 보여 준다.
 * 챗봇처럼 부가 기능을 감싸면 그 부분만 빠지고 나머지 화면은 그대로 남는다(AGENTS.md 5장 4번).
 */
export class ErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return this.props.fallback === undefined ? <PageError /> : this.props.fallback
  }
}

function PageError() {
  const email = profile.contact.items.find((item) => item.href.startsWith('mailto:'))
  return (
    <main className="grid min-h-svh place-items-center px-6 py-16">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-extrabold tracking-tight">화면을 불러오지 못했어요</h1>
        <p className="mt-3 text-muted">잠시 뒤 다시 시도해 주세요. 문제가 계속되면 이메일로 알려 주시면 고치겠습니다.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
          >
            다시 불러오기
          </button>
          <a
            href="/"
            className="rounded-full bg-surface px-5 py-2.5 text-sm font-bold text-ink ring-1 ring-line focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
          >
            처음 화면으로
          </a>
        </div>
        {email && (
          <p className="mt-6 text-sm text-muted">
            {email.label}{' '}
            <a href={email.href} className="font-bold text-ink underline underline-offset-4">
              {email.value}
            </a>
          </p>
        )}
      </div>
    </main>
  )
}
