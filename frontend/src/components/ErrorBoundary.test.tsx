import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { ErrorBoundary } from './ErrorBoundary'

/** 서버 렌더링은 오류 경계를 거치지 않으므로, 오류가 난 뒤의 상태로 직접 그려 본다 */
const renderFailed = (fallback?: React.ReactNode) => {
  const boundary = new ErrorBoundary({ children: <p>본문</p>, fallback })
  boundary.state = ErrorBoundary.getDerivedStateFromError()
  return renderToStaticMarkup(<>{boundary.render()}</>)
}

describe('ErrorBoundary', () => {
  it('오류가 없으면 자식을 그대로 그린다', () => {
    expect(renderToStaticMarkup(<ErrorBoundary>본문</ErrorBoundary>)).toBe('본문')
  })

  it('오류가 나면 다시 불러오기와 연락처가 있는 안내를 보여 준다', () => {
    const html = renderFailed()
    expect(html).toContain('화면을 불러오지 못했어요')
    expect(html).toContain('다시 불러오기')
    expect(html).toContain('href="mailto:')
    expect(html).not.toContain('본문')
  })

  it('fallback이 null이면 아무것도 그리지 않는다(챗봇용)', () => {
    expect(renderFailed(null)).toBe('')
  })
})
