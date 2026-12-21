// 타일 배경이 화면 전체로 커지는(또는 줄어드는) 전환.
// 같은 view-transition-name은 한 번에 한 요소만 가져야 하므로, 바뀌기 전 요소에서 떼어 바뀐 뒤 요소에 붙인다.
// 지원하지 않는 브라우저와 '움직임 줄이기' 설정에서는 전환 없이 바로 바꾼다.

export const SURFACE_NAME = 'section-surface'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * @param from 지금 화면에서 커지기(줄어들기) 시작할 요소
 * @param getTo 화면이 바뀐 뒤 도착할 요소 (update 뒤에 찾는다)
 * @param update 화면을 동기적으로 바꾸는 함수 (React에서는 flushSync로 감싼다)
 * @returns 화면이 바뀐 뒤 끝나는 Promise. 포커스 이동은 그 뒤에 한다.
 */
export function morphSurface(
  from: HTMLElement | null,
  getTo: () => HTMLElement | null,
  update: () => void,
): Promise<void> {
  if (!('startViewTransition' in document) || prefersReducedMotion() || !from) {
    update()
    return Promise.resolve()
  }

  from.style.viewTransitionName = SURFACE_NAME
  let to: HTMLElement | null = null
  const transition = document.startViewTransition(() => {
    from.style.viewTransitionName = ''
    update()
    to = getTo()
    if (to) to.style.viewTransitionName = SURFACE_NAME
  })
  transition.finished
    .catch(() => {})
    .finally(() => {
      if (to) to.style.viewTransitionName = ''
    })
  return transition.updateCallbackDone.catch(() => {})
}
