import { experience } from '../../data'
import { PanelHeading, type PanelProps } from '../PanelParts'

export function ExperiencePanel(props: PanelProps) {
  return (
    <>
      <PanelHeading {...props}>Experience</PanelHeading>
      <ol className="mt-10 grid gap-8 border-l-2 border-line pl-6">
        {experience.map((job) => (
          <li key={job.org} className="relative">
            <span aria-hidden="true" className="absolute top-1.5 -left-8 size-3.5 rounded-full bg-accent ring-4 ring-surface" />
            <h2 className="text-xl font-bold">{job.org}</h2>
            <p className="mt-0.5 text-sm text-muted">
              {job.role} · {job.period}
            </p>
            <ul className="mt-3 list-disc pl-5 leading-loose">
              {job.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </>
  )
}
