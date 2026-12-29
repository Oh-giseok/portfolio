import { findProject } from '../data'
import type { Route } from './routes'
import { SECTIONS } from './sections'

/** 메인 격자의 제목. index.html의 <title>과 같다 */
export const BASE_TITLE = '오기석 · 프론트엔드 개발자'

/** 주소에 맞는 브라우저 탭 제목. 탭이 여러 개일 때와 검색 결과에서 페이지를 구분하게 한다 */
export function pageTitle({ section, project }: Route): string {
  if (!section) return BASE_TITLE
  const sectionTitle = SECTIONS[section].title
  const name = project ? findProject(project)?.name : undefined
  return name ? `${name} · ${sectionTitle} · 오기석` : `${sectionTitle} · 오기석`
}
