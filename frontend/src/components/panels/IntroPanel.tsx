import { KeywordHero } from '../KeywordHero'
import type { PanelProps } from '../PanelParts'

// 소개 화면은 키워드 드래그 히어로가 전부다. 제목은 화면 읽기 프로그램용으로만 둔다.
export function IntroPanel({ headingId, headingRef }: PanelProps) {
  return (
    <>
      <h1 id={headingId} ref={headingRef} tabIndex={-1} className="sr-only">
        소개
      </h1>
      <KeywordHero />
    </>
  )
}
