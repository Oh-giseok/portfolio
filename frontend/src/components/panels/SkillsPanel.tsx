import { skills } from '../../data'
import { Lead, PanelHeading, type PanelProps } from '../PanelParts'

export function SkillsPanel(props: PanelProps) {
  return (
    <>
      <PanelHeading {...props}>Skills</PanelHeading>
      <Lead>{skills.lead}</Lead>
      <div className="mt-8 grid gap-6">
        {skills.groups.map((group) => (
          <section key={group.title} aria-label={group.title}>
            <h2 className="mb-2 text-sm font-bold text-muted">{group.title}</h2>
            <ul className="flex flex-wrap gap-2">
              {group.items.map((item) => (
                <li key={item} className="rounded-full bg-page px-3.5 py-2 text-sm font-bold">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
