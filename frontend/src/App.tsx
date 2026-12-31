import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Chatbot } from './components/Chatbot'
import { ContactButton } from './components/ContactButton'
import { ErrorBoundary } from './components/ErrorBoundary'
import { SectionPanel } from './components/SectionPanel'
import { TileGrid } from './components/TileGrid'
import { pageTitle } from './lib/pageTitle'
import { parsePath, pathFor, type Route, type SectionId } from './lib/routes'
import { morphSurface } from './lib/viewTransition'

/**
 * 이 기록을 어디서 열었는지. 되돌아갈 때 history.back()을 써서 방문 기록이 쌓이지 않게 한다.
 * - fromGrid: 격자에서 섹션을 열었다
 * - fromList: 프로젝트 목록에서 상세를 열었다
 */
type HistoryState = { fromGrid?: boolean; fromList?: boolean } | null

const historyState = () => window.history.state as HistoryState

export default function App() {
  const [route, setRoute] = useState<Route>(() => parsePath(window.location.pathname))
  const routeRef = useRef(route)
  const gridScrollY = useRef(0)
  const tileSurfaces = useRef(new Map<SectionId, HTMLElement>())
  const tileLinks = useRef(new Map<SectionId, HTMLAnchorElement>())
  const panelSurface = useRef<HTMLDivElement>(null)
  const panelHeading = useRef<HTMLHeadingElement>(null)

  // 주소가 이미 바뀐 상태에서 화면을 맞춘다. 격자 ↔ 섹션은 확장 전환, 그 밖에는 바로 바꾼다.
  const show = useCallback((next: Route) => {
    const prev = routeRef.current
    if (prev.section === next.section && prev.project === next.project) return

    const apply = () => {
      flushSync(() => setRoute(next))
      routeRef.current = next
      window.scrollTo(0, next.section ? 0 : gridScrollY.current)
    }
    const focusHeading = () => panelHeading.current?.focus({ preventScroll: true })

    if (prev.section === null && next.section) {
      gridScrollY.current = window.scrollY
      morphSurface(tileSurfaces.current.get(next.section) ?? null, () => panelSurface.current, apply).then(
        focusHeading,
      )
    } else if (prev.section && next.section === null) {
      const from = prev.section
      morphSurface(panelSurface.current, () => tileSurfaces.current.get(from) ?? null, apply).then(() =>
        tileLinks.current.get(from)?.focus({ preventScroll: true }),
      )
    } else {
      apply()
      // 상세 → 목록은 ProjectsPanel이 방금 본 프로젝트 카드로 포커스를 돌려준다
      const backToList = prev.section === next.section && prev.project && !next.project
      if (!backToList) focusHeading()
    }
  }, [])

  const openSection = useCallback(
    (section: SectionId) => {
      window.history.pushState({ fromGrid: true } satisfies HistoryState, '', pathFor(section))
      show({ section, project: null })
    },
    [show],
  )

  const close = useCallback(() => {
    const { section, project } = routeRef.current
    if (!section) return
    if (!project && historyState()?.fromGrid) {
      window.history.back() // popstate에서 격자로 돌아간다
      return
    }
    window.history.pushState(null, '', pathFor(null))
    show({ section: null, project: null })
  }, [show])

  /** 프로젝트 상세를 열거나(slug), 목록으로 돌아간다(null). */
  const openProject = useCallback(
    (slug: string | null) => {
      if (slug) {
        window.history.pushState({ fromList: true } satisfies HistoryState, '', pathFor('projects', slug))
      } else if (historyState()?.fromList) {
        window.history.back()
        return
      } else {
        window.history.pushState(null, '', pathFor('projects'))
      }
      show({ section: 'projects', project: slug })
    },
    [show],
  )

  // 합치기 전 주소(/experience, /contact)로 들어오면 주소 줄을 지금 섹션 주소(/about)로 바꿔 둔다 (D-06)
  useEffect(() => {
    const first = parsePath(window.location.pathname)
    const canonical = pathFor(first.section, first.project)
    if (first.section && canonical !== window.location.pathname.replace(/\/+$/, '')) {
      window.history.replaceState(window.history.state, '', canonical)
    }
  }, [])

  useEffect(() => {
    document.title = pageTitle(route)
  }, [route])

  useEffect(() => {
    const onPopState = () => show(parsePath(window.location.pathname))
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [show])

  useEffect(() => {
    if (!route.section) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [route.section, close])

  const setTileSurface = useCallback((section: SectionId, el: HTMLElement | null) => {
    if (el) tileSurfaces.current.set(section, el)
    else tileSurfaces.current.delete(section)
  }, [])
  const setTileLink = useCallback((section: SectionId, el: HTMLAnchorElement | null) => {
    if (el) tileLinks.current.set(section, el)
    else tileLinks.current.delete(section)
  }, [])

  return (
    <>
      <main>
        {/* 격자는 섹션이 열려 있어도 남겨 둔다. 닫을 때 원래 타일 자리로 줄어들어야 하기 때문이다. */}
        <TileGrid
          hidden={route.section !== null}
          onOpen={openSection}
          surfaceRef={setTileSurface}
          linkRef={setTileLink}
        />
        {route.section && (
          <SectionPanel
            key={route.section}
            section={route.section}
            project={route.project}
            onOpenProject={openProject}
            onClose={close}
            surfaceRef={panelSurface}
            headingRef={panelHeading}
          />
        )}
      </main>
      {/* 연락 창은 백엔드를 쓰지 않으므로 챗봇과 따로 둔다. 챗봇이 빠져도 연락처는 열린다 */}
      <ContactButton />
      {/* 챗봇에서 오류가 나면 챗봇만 빠지고 본문은 그대로 보인다 */}
      <ErrorBoundary fallback={null}>
        <Chatbot />
      </ErrorBoundary>
    </>
  )
}
