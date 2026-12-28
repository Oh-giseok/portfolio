import type { CodeSample } from '../data'

/** 발췌한 코드의 공통 들여쓰기를 걷어 내 왼쪽에 붙여 보여 준다 */
const dedent = (code: string) => {
  const lines = code.split('\n')
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length))
  return lines.map((l) => l.slice(indent)).join('\n')
}

/** 이 레포의 실제 코드 발췌를 편집기 창처럼 보여 준다. 이미지가 아닌 글자라서 선택·복사하고 화면 읽기 프로그램으로 읽을 수 있다 */
export function CodeWindow({ sample, className = 'mt-6' }: { sample: CodeSample; className?: string }) {
  return (
    <figure className={className}>
      <div className="overflow-hidden rounded-2xl bg-ink text-white shadow-lg shadow-ink/20">
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-2.5">
          <span aria-hidden="true" className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-white/25" />
            <span className="size-2.5 rounded-full bg-white/25" />
            <span className="size-2.5 rounded-full bg-white/25" />
          </span>
          <span className="truncate font-mono text-xs text-white/60">
            {sample.project && <span className="mr-2 font-sans font-bold text-white/85">{sample.project}</span>}
            {sample.example && (
              <span className="mr-2 rounded-full bg-white/15 px-2 py-0.5 font-sans font-bold text-white">예시 코드</span>
            )}
            {sample.file}
          </span>
        </div>
        {/* 가로로 긴 줄은 스크롤. 키보드로도 스크롤할 수 있게 tabIndex를 둔다 */}
        <pre tabIndex={0} className="overflow-x-auto p-4 [tab-size:2] text-xs leading-relaxed focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent sm:text-[0.8125rem]">
          <code className="font-mono">{dedent(sample.code)}</code>
        </pre>
      </div>
      <figcaption className="mt-2 text-sm leading-relaxed text-muted">
        {sample.caption}
        {sample.url && (
          <>
            {' '}
            <a
              href={sample.url}
              target="_blank"
              rel="noreferrer"
              className="font-semibold whitespace-nowrap text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              GitHub에서 보기 ↗<span className="sr-only"> (새 탭에서 열림)</span>
            </a>
          </>
        )}
      </figcaption>
    </figure>
  )
}
