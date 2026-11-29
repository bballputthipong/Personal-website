'use client'

import Link from 'next/link'
import { useLayoutEffect, useRef, useState } from 'react'
import type { LifeCategory } from '@/lib/life-journal'
import type { LifeFeedPost } from '@/lib/life-data'
import { LifeCard } from './LifeCard'

export default function LifeMasonry({ posts: firstPage, category, nextOffset }: { posts: LifeFeedPost[]; category?: LifeCategory; nextOffset: number | null }) {
  const [extra, setExtra] = useState<LifeFeedPost[]>([])
  const [next, setNext] = useState(nextOffset)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const grid = useRef<HTMLDivElement>(null)
  const posts = firstPage.concat(extra)
  const count = posts.length

  async function loadMore() {
    if (next === null || pending) return
    setPending(true)
    setError('')
    try {
      const query = new URLSearchParams({ offset: String(next) })
      if (category) query.set('category', category)
      const response = await fetch(`/api/life-feed?${query}`)
      if (!response.ok) throw Error('Could not load more posts. Try again.')
      const page = await response.json() as { posts: LifeFeedPost[]; nextOffset: number | null }
      const known = new Set(posts.map(({ id }) => id))
      setExtra((current) => current.concat(page.posts.filter(({ id }) => !known.has(id))))
      setNext(page.nextOffset)
    } catch {
      setError('Could not load more posts. Try again.')
    } finally {
      setPending(false)
    }
  }
  useLayoutEffect(() => {
    const node = grid.current
    if (!node) return
    let frame = 0
    function arrange() {
      frame = 0
      if (!node) return
      const css = getComputedStyle(node)
      const columns = Number(css.getPropertyValue('--life-columns'))
      const gap = Number.parseFloat(css.columnGap)
      const width = (node.clientWidth - gap * (columns - 1)) / columns
      const offsets = Array.from({ length: columns }, () => 0)
      if (width <= 0) return
      node.dataset.ready = 'true'
      const cards = Array.from(node.children) as HTMLElement[]
      for (const card of cards) card.style.width = `${width}px`
      const heights = cards.map((card) => card.offsetHeight)
      cards.forEach((card, index) => {
        const column = offsets.indexOf(Math.min(...offsets))
        card.style.left = `${column * (width + gap)}px`
        card.style.top = `${offsets[column]}px`
        offsets[column] += heights[index]
      })
      node.style.height = `${Math.max(...offsets)}px`
    }
    const observer = new ResizeObserver(() => { if (!frame) frame = requestAnimationFrame(arrange) })
    observer.observe(node)
    for (const card of node.children) observer.observe(card)
    arrange()
    return () => { observer.disconnect(); cancelAnimationFrame(frame) }
  }, [count, category])

  if (!posts.length) return <div className="empty-note">No posts in this category yet. {category && <Link className="text-link" href="/life">View all posts</Link>}</div>
  return <>
    <div className="life-masonry" ref={grid}>
      {posts.map((post, index) => <div className="life-masonry-item" key={post.id}><LifeCard post={post} category={category} eager={index < 4} priority={index < 2} /></div>)}
    </div>
    {next !== null && <div className="life-load"><button type="button" className="button button-dark" disabled={pending} onClick={() => void loadMore()}>{pending ? 'Loading…' : 'Load more'}</button>
      {error && <p role="alert">{error}</p>}</div>}
  </>
}
