'use client'

import Link from 'next/link'
import Image from 'next/image'
import { BookOpen, Globe2, Footprints, Palette, Play, Images } from 'lucide-react'
import { coverOf, type Journal, type LifeCategory } from '@/lib/life-journal'
import { useEffect, useRef, useState } from 'react'
import { lifeThumbnailWidths } from '@/lib/life-thumbnails'
import type { LifeFeedPost } from '@/lib/life-data'
import './life-tiles.css'

const icons = { 'The Bookshelf': BookOpen, 'The Culture': Globe2, 'The Physical': Footprints, 'The Studio': Palette }
const noteArt = {
  'The Bookshelf': ['life-bookshelf', 'career-forms'],
  'The Culture': ['life-culture', 'bangkok-infrastructure', 'bangkok-hero'],
  'The Physical': ['life-physical', 'career-lines'],
  'The Studio': ['life-studio', 'strategy-graphic', 'career-forms', 'bangkok-infrastructure', 'career-lines'],
} satisfies Record<LifeCategory, string[]>
const tileSizes = '(max-width:767px) 50vw, (max-width:1023px) 33vw, (max-width:1488px) 25vw, 360px'

export function CategoryIcon({ category }: { category: LifeCategory }) {
  const Icon = icons[category]
  return <Icon size={17} aria-hidden="true" />
}

export function LifeImage({ src, alt, focal, width, height, eager = false, priority = eager, onSettled }: {
  src: string; alt: string; focal?: string; width?: number; height?: number; eager?: boolean; priority?: boolean; onSettled?: () => void
}) {
  const [missing, setMissing] = useState(false)
  if (!src || missing) return <div className="life-media-unavailable">Image unavailable</div>
  const onFailure = () => { setMissing(true); onSettled?.() }
  const loading = eager ? 'eager' : 'lazy'
  const fetchPriority = priority ? 'high' : 'auto'
  if (focal && /^\/api\/life-media\/[a-f0-9-]{36}$/.test(src)) {
    return <img src={`${src}?w=640`} srcSet={lifeThumbnailWidths.map((size) => `${src}?w=${size} ${size}w`).join(', ')}
      sizes={tileSizes} alt={alt} loading={loading} fetchPriority={fetchPriority} decoding="async" className="life-tile-photo"
      style={{ objectPosition: focal }} onError={onFailure} onLoad={onSettled}
      ref={(image) => { if (image?.complete && image.naturalWidth) onSettled?.() }} />
  }
  const unoptimized = !/^\/(life-demo|editorial)\//.test(src)
  if (!focal) return <Image src={src} alt={alt} width={width || 1200} height={height || 900} className="life-original-image"
    sizes="(max-width:767px) 100vw, 65vw" unoptimized={unoptimized} onError={onFailure} />
  return <Image src={src} alt={alt} fill sizes={tileSizes} loading={loading} fetchPriority={fetchPriority}
    unoptimized={unoptimized} style={{ objectFit: 'cover', objectPosition: focal }} onError={onFailure} onLoad={onSettled} />
}

function LifeVideoTile({ src, poster, focal, autoplay, eager, priority }: { src?: string; poster: string; focal: string; autoplay: boolean; eager: boolean; priority: boolean }) {
  const tile = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [posterReady, setPosterReady] = useState(!poster)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const element = tile.current
    if (!autoplay || !src || !element || !('IntersectionObserver' in window)) return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
    let inView = false
    function update() {
      setVisible(inView && !motion.matches && !connection?.saveData && !document.hidden)
    }
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= .4
      update()
    }, { threshold: .4 })
    observer.observe(element)
    motion.addEventListener('change', update)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [autoplay, src])

  const [readyToStream, setReadyToStream] = useState(false)
  const canStream = visible && posterReady && readyToStream && Boolean(src)
  useEffect(() => {
    if (!visible || !posterReady) return
    // Let first-viewport posters and still images finish before opening video streams.
    const timer = window.setTimeout(() => setReadyToStream(true), 650)
    return () => window.clearTimeout(timer)
  }, [visible, posterReady])
  return <div className="life-video-layer" ref={tile}>
    {poster ? <LifeImage src={poster} alt="" focal={focal} eager={eager} priority={priority} onSettled={() => setPosterReady(true)} /> : <div className="life-video-fallback" />}
    {canStream && <video src={src} className="life-inline-video" muted loop playsInline autoPlay preload="none" aria-hidden="true" tabIndex={-1}
      style={{ objectPosition: focal }} data-playing={playing} onLoadStart={() => setPlaying(false)} onPlaying={() => setPlaying(true)} onError={() => setPlaying(false)} />}
    {(!canStream || !playing) && <span className="life-play" role="img" aria-label="Video"><Play size={22} fill="currentColor" /></span>}
  </div>
}

export function LifeTile({ post, autoplay = false, eager = false, priority = eager, mediaCount = post.media.length }: {
  post: Pick<Journal, 'type' | 'category' | 'ratio' | 'poster' | 'caption' | 'textBody' | 'media' | 'coverId' | 'x' | 'y'>;
  autoplay?: boolean; eager?: boolean; priority?: boolean; mediaCount?: number
}) {
  const cover = coverOf(post)
  const focal = `${post.x}% ${post.y}%`
  const art = noteArt[post.category]
  const seed = Array.from(post.caption || post.textBody).reduce((hash, character) => Math.imul(31, hash) + (character.codePointAt(0) || 0), 0) >>> 0
  return <div className={`life-tile life-tile-${post.type.toLowerCase()}`} data-category={post.category}
    data-landscape={post.ratio === '16:9' || post.ratio === '4:3' || undefined} style={{ aspectRatio: post.ratio.replace(':', '/') }}>
    {post.type === 'TEXT' ? <>
      <div className="life-note-art"><LifeImage src={`/editorial/${art[seed % art.length]}.webp`} alt="" focal="50% 50%" eager={eager} priority={priority} /></div>
      <div className="life-note-copy"><p>{post.textBody || 'Your text appears here.'}</p></div>
    </> : post.type === 'VIDEO' ? <LifeVideoTile key={`${post.poster}:${post.media[0]?.url}`} src={post.media[0]?.url} poster={post.poster} focal={focal} autoplay={autoplay} eager={eager} priority={priority} /> :
      <LifeImage key={cover?.url} src={cover?.url || ''} alt={cover?.alt || ''} focal={focal} eager={eager} priority={priority} />}
    <span className="life-category-badge" title={post.category} role="img" aria-label={post.category}><CategoryIcon category={post.category} /></span>
    {post.type === 'IMAGE' && mediaCount > 1 && <span className="life-count" aria-label={`${mediaCount} images`}><Images size={14} aria-hidden="true" />{mediaCount}</span>}
  </div>
}

export function LifeCard({ post, category, eager, priority }: { post: LifeFeedPost; category?: string; eager?: boolean; priority?: boolean }) {
  const href = `/life/${encodeURIComponent(post.id)}${category ? `?category=${encodeURIComponent(category)}` : ''}`
  return <Link className="life-card" href={href} scroll={false} prefetch={false} aria-label={`${post.category}: ${post.caption || post.textBody.slice(0, 90) || 'Untitled'}${post.type === 'VIDEO' ? ' (video)' : ''}`}>
    <LifeTile post={post} autoplay eager={eager} priority={priority} mediaCount={post.mediaCount} />
    {post.caption && <p className="life-caption">{post.caption}</p>}
  </Link>
}
