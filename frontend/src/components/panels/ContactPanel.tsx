import { profile } from '../../data'
import { Lead, PanelHeading, type PanelProps } from '../PanelParts'

export function ContactPanel(props: PanelProps) {
  const { contact } = profile
  return (
    <>
      <PanelHeading {...props}>{contact.title}</PanelHeading>
      <Lead>{contact.lead}</Lead>
      <ul className="mt-8 grid max-w-md gap-3">
        {contact.items.map((item) => {
          const row = 'flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 rounded-2xl bg-page px-5 py-4 font-bold'
          if (!item.href) {
            return (
              <li key={item.label} className={row}>
                {item.label}
                <span className="font-medium text-muted">{item.status}</span>
              </li>
            )
          }
          const external = item.href.startsWith('http')
          return (
            <li key={item.label}>
              <a
                href={item.href}
                {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
                className={`${row} transition-colors hover:bg-line focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink`}
              >
                {item.label}
                <span className="font-medium break-all text-accent">
                  {item.value}
                  {external && <span className="sr-only"> (새 탭에서 열림)</span>}
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </>
  )
}
