import { domToReact, Element, htmlToDOM } from 'html-react-parser'
import Link from 'next/link'
import { Plus } from 'lucide-react'

type Entry = {
  id: string
  title: string
  company: string
  year: string
  description: string
  content: string | null
}

export default function AboutTimeline({ items, label }: { items: Entry[]; label: string }) {
  if (items.length === 0) return null

  return (
    <ul className="profile-timeline">
      {items.map((item) => {
        const description = htmlToDOM(item.description.trim()).filter((node) =>
          node.type !== 'text' || node.data.trim())
        const hasLead = description[0] instanceof Element && description[0].name === 'p'
        const lead = hasLead ? description.slice(0, 1) : description
        const highlights = hasLead ? description.slice(1) : []
        return (
          <li className="profile-timeline-row" key={item.id}>
            <p className="profile-record-date">{item.year}</p>
            <article className="profile-record">
              {item.company && <p className="profile-company">{item.company}</p>}
              <h3>{item.title.trim()}</h3>
              <div className="profile-description">{domToReact(lead)}</div>
              {highlights.length > 0 && <details className="profile-highlights">
                <summary><Plus size={16} aria-hidden="true" /> {label}</summary>
                <div className="profile-description">{domToReact(highlights)}</div>
              </details>}
              {item.content && <Link className="text-link profile-detail-link" href={`/about/${item.id}`}>Read the full story</Link>}
            </article>
          </li>
        )
      })}
    </ul>
  )
}
