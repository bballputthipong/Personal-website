'use client'

import Link from 'next/link'
import { useLayoutEffect, useRef, useState } from 'react'
import type { LifePost } from '@/lib/life-journal'
import { LifeCard } from './LifeCard'

export default function LifeMasonry({ posts, category }: { posts: LifePost[]; category?: string }) {
  const [limit, setLimit] = useState(12)
  const grid = useRef<HTMLDivElement>(null)
  const count = Math.min(limit, posts.length)
  useLayoutEffect(() => {
    const node = grid.current
    if (!node) return
    function arrange() {
      if (!node) return
      const css = getComputedStyle(node)
      const columns = Number(css.getPropertyValue('--life-columns'))
      const gap = Number.parseFloat(css.columnGap)
      const width = (node.clientWidth - gap * (columns - 1)) / columns
      const offsets = Array.from({ length: columns }, () => 0)
      if (width <= 0) return
      node.dataset.ready = 'true'
      for (const wrapper of node.children) {
        const card = wrapper as HTMLElement
        const column = offsets.indexOf(Math.min(...offsets))
        card.style.width = `${width}px`
        card.style.left = `${column * (width + gap)}px`
        card.style.top = `${offsets[column]}px`
        offsets[column] += card.offsetHeight
      }
      node.style.height = `${Math.max(...offsets)}px`
    }
    const observer = new ResizeObserver(arrange)
    observer.observe(node)
    for (const card of node.children) observer.observe(card)
    arrange()
    return () => observer.disconnect()
  }, [count, category])

  if (!posts.length) return <div className="empty-note">No posts in this category yet. {category && <Link className="text-link" href="/life">View all posts</Link>}</div>
  return <>
    <div className="life-masonry" ref={grid}>
      {posts.slice(0, count).map((post, index) => <div className="life-masonry-item" key={post.id}><LifeCard post={post} category={category} eager={index < 2} /></div>)}
    </div>
    {count < posts.length && <div className="life-load"><button type="button" className="button button-dark" onClick={() => setLimit(count + 12)}>Load more</button></div>}
  </>
}
