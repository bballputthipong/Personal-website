'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { coverOf, type LifePost } from '@/lib/life-journal'
import { CategoryIcon, LifeImage } from './LifeCard'
import ArticleContent from '@/components/article/ArticleContent'

export function LifeViewerBody({ post }: { post: LifePost }) {
  const initial = Math.max(0, post.media.findIndex(({ id }) => id === coverOf(post)?.id))
  const [index, setIndex] = useState(initial)
  const galleryRoot = useRef<HTMLDivElement>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const video = useRef<HTMLVideoElement>(null)
  const [videoError, setVideoError] = useState(false)
  const gallery = post.type === 'IMAGE' && post.media.length > 1
  const move = (delta: number) => setIndex((position) => Math.max(0, Math.min(post.media.length - 1, position + delta)))
  useEffect(() => {
    const player = video.current
    return () => player?.pause()
  }, [])
  useEffect(() => {
    if (!gallery || !galleryRoot.current?.closest('.life-dialog, .life-direct-viewer')) return
    const handleArrow = (event: KeyboardEvent) => {
      if (event.altKey || event.metaKey || event.ctrlKey || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
      event.preventDefault()
      const delta = event.key === 'ArrowLeft' ? -1 : 1
      setIndex((position) => Math.max(0, Math.min(post.media.length - 1, position + delta)))
    }
    window.addEventListener('keydown', handleArrow)
    return () => window.removeEventListener('keydown', handleArrow)
  }, [gallery, post.media.length])
  const item = post.media[index]
  return <div ref={galleryRoot} className="life-viewer-body" data-text={post.type === 'TEXT'} onKeyDown={(event) => {
    if (galleryRoot.current?.closest('.life-dialog, .life-direct-viewer')) return
    if (!gallery || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return
    event.preventDefault()
    move(event.key === 'ArrowLeft' ? -1 : 1)
  }}>
    {post.type !== 'TEXT' && <div className="life-viewer-gallery">
      <div className="life-viewer-media" data-type={post.type} onTouchStart={({ touches }) => { swipe.current = { x: touches[0].clientX, y: touches[0].clientY } }}
        onTouchEnd={({ changedTouches }) => { const start = swipe.current; swipe.current = null
          if (!gallery || !start) return
          const dx = changedTouches[0].clientX - start.x, dy = changedTouches[0].clientY - start.y
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1)
        }}>
        {post.type === 'IMAGE' ? <LifeImage key={item?.id} src={item?.url || ''} alt={item?.alt || ''} width={item?.width} height={item?.height} />
          : item && !videoError ? <video ref={video} controls playsInline preload="metadata" poster={post.poster || undefined} src={item.url} onError={() => setVideoError(true)} />
          : <p className="life-media-unavailable">Video unavailable</p>}
        {gallery && <>
          <button className="life-gallery-prev" aria-label="Previous image" disabled={index === 0} onClick={() => move(-1)}><ChevronLeft /></button>
          <button className="life-gallery-next" aria-label="Next image" disabled={index === post.media.length - 1} onClick={() => move(1)}><ChevronRight /></button>
        </>}
      </div>
      {gallery && <div className="life-gallery-pages">
        {post.media.map(({ id }, i) => <button key={id} aria-label={`Show image ${i + 1}`} aria-current={i === index ? 'true' : undefined} onClick={() => setIndex(i)}><span /></button>)}
        <span aria-live="polite">{index + 1} / {post.media.length}</span>
      </div>}
    </div>}
    <div className="life-viewer-copy">
      <p className="life-viewer-category"><CategoryIcon category={post.category} />{post.category}{post.mock && <span>Sample post</span>}</p>
      {post.type === 'TEXT' && !post.legacyContent && <p className="life-viewer-text">{post.textBody}</p>}
      {post.caption && <p className="life-viewer-caption">{post.caption}</p>}
      {post.detail && <p>{post.detail}</p>}
      {post.legacyContent && <ArticleContent rawHtml={post.legacyContent} className="prose prose-sm" />}
      {post.pdfUrl && <a href={post.pdfUrl} className="text-link" target="_blank" rel="noreferrer">Open attachment (PDF)</a>}
    </div>
  </div>
}

export default function LifeViewer({ post, next, previous, category, modal }: { post: LifePost; next?: string; previous?: string; category?: string; modal?: boolean }) {
  const router = useRouter()
  const dialog = useRef<HTMLDialogElement>(null)
  const [feedback, setFeedback] = useState('')
  const query = category ? `?category=${encodeURIComponent(category)}` : ''
  const feed = `/life${query}`
  useEffect(() => {
    const element = dialog.current
    if (!modal || !element) return
    const previousFocus = document.activeElement as HTMLElement | null
    element.showModal()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      element.close()
      document.body.style.overflow = overflow
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true })
    }
  }, [modal])
  async function share() {
    const url = new URL(`/life/${encodeURIComponent(post.id)}`, location.origin).href
    try {
      if (navigator.share) await navigator.share({ url })
      else { await navigator.clipboard.writeText(url); setFeedback('Link copied.') }
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError')) setFeedback('Could not share this link.')
    }
  }
  const close = () => modal ? router.back() : router.push(feed)
  const content = <>
    <header className="life-viewer-bar">
      {modal ? <button onClick={close}>Back to Life</button> : <Link href={feed}>Back to Life</Link>}
      <button aria-label="Close viewer" onClick={close}><X size={22} /></button>
    </header>
    <LifeViewerBody key={post.id} post={post} />
    <div className="life-viewer-share"><button className="text-link" onClick={share}>Share or copy link</button><span role="status">{feedback}</span></div>
    <nav aria-label="Adjacent Life posts" className="life-viewer-bar">
      {previous ? <Link href={`/life/${previous}${query}`} replace={modal} scroll={false}>Previous post</Link> : <span />}
      {next && <Link href={`/life/${next}${query}`} replace={modal} scroll={false}>Next post</Link>}
    </nav>
  </>
  return modal ? <dialog ref={dialog} className="life-dialog" aria-label="Life post" onCancel={(event) => { event.preventDefault(); close() }}>{content}</dialog>
    : <article className="life-direct-viewer" aria-label="Life post">{content}</article>
}
