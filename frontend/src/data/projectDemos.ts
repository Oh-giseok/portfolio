/**
 * Portfolio 목록에서 마우스를 올리면 재생할 기능 시연 영상.
 * `src/assets/demos/<slug>.mp4`(slug는 projects.json 기준)를 넣으면 자동으로 연결된다.
 * 영상이 없는 프로젝트는 화면 캡처를 차례로 넘겨 보여 준다.
 */
const files = import.meta.glob<string>('../assets/demos/*.mp4', { query: '?url', import: 'default', eager: true })

/** 모바일 화면을 세로로 녹화한 영상. 가운데에 두고 양옆은 같은 영상을 흐리게 깔아 채운다 */
const PORTRAIT = new Set(['eatlog', 'story'])

export type ProjectDemo = { src: string; portrait: boolean }

export const projectDemos: Record<string, ProjectDemo> = Object.fromEntries(
  Object.entries(files).map(([path, src]) => {
    const slug = path.split('/').pop()!.replace(/\.mp4$/, '')
    return [slug, { src, portrait: PORTRAIT.has(slug) }]
  }),
)
