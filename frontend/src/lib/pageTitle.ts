import { findProject } from '../data'
import type { Route } from './routes'
import { SECTIONS } from './sections'

/** 메인 격자의 제목. index.html의 <title>과 같다 */
export const BASE_TITLE = '오기석의 포트폴리오'

/** 주소에 맞는 브라우저 탭 제목. 탭이 여러 개일 때와 검색 결과에서 페이지를 구분하게 한다 */
export function pageTitle({ section, project }: Route): string {
  if (!section) return BASE_TITLE
  const sectionTitle = SECTIONS[section].title
  const name = project ? findProject(project)?.name : undefined
  return name ? `${name} · ${sectionTitle} · ${BASE_TITLE}` : `${sectionTitle} · ${BASE_TITLE}`
}
