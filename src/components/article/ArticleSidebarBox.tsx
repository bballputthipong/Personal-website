'use client'

import { useId, useState } from 'react'
import type { ArticleSidebarPlacement } from '@/lib/article-sidebar'

interface ArticleSidebarBoxProps {
  label: string
  title: string
  content: string
  placement: ArticleSidebarPlacement
}

export default function ArticleSidebarBox({ label, title, content, placement }: ArticleSidebarBoxProps) {
  const [expanded, setExpanded] = useState(false)
  const panelId = useId()
  return (
    <aside className="article-callout" data-expanded={expanded} data-placement={placement}>
      <button type="button" className="article-callout-toggle" aria-expanded={expanded} aria-controls={panelId} onClick={() => setExpanded((isExpanded) => !isExpanded)}>
        <span className="article-callout-label">{label || 'Further reading'}</span>
        <span className="article-callout-title">{title || label || 'Read more'}</span>
        <span aria-hidden="true" className="article-callout-icon" />
      </button>
      <div id={panelId} className="article-callout-panel" inert={!expanded} aria-hidden={!expanded}>
        <div className="article-callout-clip">
          <div className="article-callout-content" dangerouslySetInnerHTML={{ __html: content }} />
        </div>
      </div>
    </aside>
  )
}
