/**
 * Portfolio 목록에서 마우스를 올리면 재생할 기능 시연 영상.
 * `src/assets/demos/<slug>.mp4`(slug는 projects.json 기준)를 넣으면 자동으로 연결된다.
 * 같은 이름의 `.jpg`는 영상 첫 프레임으로, 재생 전까지 영상 대신 보여 준다(영상을 미리 받지 않으려고).
 * 영상이 없는 프로젝트는 화면 캡처를 차례로 넘겨 보여 준다.
 */
const files = import.meta.glob<string>('../assets/demos/*.mp4', { query: '?url', import: 'default', eager: true })
const posters = import.meta.glob<string>('../assets/demos/*.jpg', { query: '?url', import: 'default', eager: true })

/** 모바일 화면을 세로로 녹화한 영상. 가운데에 두고 양옆은 첫 프레임을 흐리게 깔아 채운다 */
const PORTRAIT = new Set(['eatlog', 'story'])

export type ProjectDemo = { src: string; poster: string | undefined; portrait: boolean }

export const projectDemos: Record<string, ProjectDemo> = Object.fromEntries(
  Object.entries(files).map(([path, src]) => {
    const slug = path.split('/').pop()!.replace(/\.mp4$/, '')
    return [slug, { src, poster: posters[path.replace(/\.mp4$/, '.jpg')], portrait: PORTRAIT.has(slug) }]
  }),
)
