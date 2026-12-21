import { profile } from '../../data'
import { Lead, PanelHeading, SubHeading, type PanelProps } from '../PanelParts'

export function AboutPanel(props: PanelProps) {
  const { about } = profile
  return (
    <>
      <PanelHeading {...props}>
        {about.title[0]}
        <br />
        {about.title[1]}
      </PanelHeading>
      <Lead>{about.lead}</Lead>

      <SubHeading>일하는 범위</SubHeading>
      <ol className="mt-4 flex flex-wrap gap-1.5 text-sm font-semibold sm:text-base">
        {about.flow.map((step, i) => (
          <li key={step} className="rounded-full bg-white/15 px-3 py-1.5">
            {i > 0 && <span className="mr-1.5 opacity-70" aria-hidden="true">→</span>}
            {step}
          </li>
        ))}
      </ol>

      <SubHeading>일하는 방식</SubHeading>
      <ul className="mt-3 list-disc pl-5 leading-loose">
        {about.ways.map((way) => (
          <li key={way}>{way}</li>
        ))}
      </ul>
    </>
  )
}
