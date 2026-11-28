'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { ArticleHeading } from '@/lib/article-outline'

export default function ArticleTimeline({ chapters, label = 'In this article', ariaLabel = 'Article timeline' }: { chapters: ArticleHeading[]; label?: string; ariaLabel?: string }) {
  const [current, setCurrent] = useState(chapters[0]?.id)
  const track = useRef<HTMLOListElement>(null)
  const currentIndex = chapters.findIndex(({ id }) => id === current)

  useEffect(() => {
    const rail = track.current
    const nav = rail?.closest('nav')
    const article = nav?.closest('article')
    const header = article?.querySelector(':scope > header')
    if (!rail || !nav || !article || !header) return
    const dialog = article.closest('dialog')
    const targets = chapters.map(({ id }) => article.querySelector<HTMLElement>(`#${CSS.escape(id)}`))
    const scrollContainer = dialog ?? window
    let frame = 0
    const sync = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const stop = nav.getBoundingClientRect().bottom + 64
        const tops = targets.map((target) => target?.getBoundingClientRect().top)
        const viewportBottom = dialog?.getBoundingClientRect().bottom ?? window.innerHeight
        const atEnd = article.getBoundingClientRect().bottom <= viewportBottom + 1 &&
          header.getBoundingClientRect().bottom <= nav.getBoundingClientRect().top + 1
        const reached = tops.findLastIndex((top) => top !== undefined && top <= stop)
        const active = atEnd ? chapters.length - 1 : Math.max(0, reached)
        const from = tops[active]
        const to = tops[active + 1]
        const fraction = from !== undefined && to !== undefined && to > from ? Math.max(0, Math.min(1, (stop - from) / (to - from))) : 0
        rail.style.setProperty('--chapter-reached', String(active + fraction))
        setCurrent(chapters[active]?.id)
      })
    }
    const observer = new ResizeObserver(sync)
    observer.observe(article)
    observer.observe(nav)
    sync()
    scrollContainer.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      scrollContainer.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
    }
  }, [chapters])

  useEffect(() => {
    const rail = track.current
    const active = rail?.querySelector<HTMLElement>('[aria-current="location"]')
    if (!rail || !active) return
    const viewport = rail.getBoundingClientRect()
    const position = active.getBoundingClientRect()
    const offset = position.left < viewport.left ? position.left - viewport.left - 4 : Math.max(0, position.right - viewport.right + 4)
    if (!offset) return
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    rail.scrollBy({ left: offset, behavior })
  }, [current])

  return (
    <nav className="chapter-nav" aria-label={ariaLabel}>
      <div className="shell chapter-inner">
        <p className="chapter-title">{label}</p>
        <ol ref={track} className="chapter-track">
          {chapters.map(({ id, title }, index) => (
            <li key={id} data-passed={index < currentIndex || undefined} style={{ '--chapter-step': index } as CSSProperties}>
              <a href={`#${id}`} aria-current={current === id ? 'location' : undefined} title={title} onClick={() => setCurrent(id)}>
                <span className="chapter-position">{String(index + 1).padStart(2, '0')}</span>
                <span className="chapter-label">{title.replace(/^\d+\.\s*/, '')}</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  )
}
