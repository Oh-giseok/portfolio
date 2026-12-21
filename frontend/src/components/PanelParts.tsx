import type { ReactNode, Ref } from 'react'

export type PanelProps = { headingId: string; headingRef: Ref<HTMLHeadingElement> }

export function PanelHeading({ headingId, headingRef, children }: PanelProps & { children: ReactNode }) {
  return (
    <h1
      id={headingId}
      ref={headingRef}
      tabIndex={-1}
      className="text-4xl leading-tight font-extrabold tracking-tight focus:outline-none sm:text-5xl"
    >
      {children}
    </h1>
  )
}

export function Lead({ children }: { children: ReactNode }) {
  return <p className="mt-5 max-w-2xl text-lg leading-relaxed opacity-90 sm:text-xl">{children}</p>
}

export function SubHeading({ children }: { children: ReactNode }) {
  return <h2 className="mt-12 text-xl font-bold tracking-tight">{children}</h2>
}
