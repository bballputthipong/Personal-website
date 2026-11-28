'use client'

import Link from 'next/link'
import Image from 'next/image'
import { BookOpen, Globe2, Footprints, Palette, Play, Images } from 'lucide-react'
import { coverOf, type Journal, type LifeCategory, type LifePost } from '@/lib/life-journal'
import { useState } from 'react'

const icons = { 'The Bookshelf': BookOpen, 'The Culture': Globe2, 'The Physical': Footprints, 'The Studio': Palette }
export function CategoryIcon({ category }: { category: LifeCategory }) {
  const Icon = icons[category]
  return <Icon size={17} aria-hidden="true" />
}

export function LifeImage({ src, alt, focal, width, height }: { src: string; alt: string; focal?: string; width?: number; height?: number }) {
  const [missing, setMissing] = useState(false)
  if (!src || missing) return <div className="life-media-unavailable">Image unavailable</div>
  const unoptimized = !src.startsWith('/life-demo/')
  if (!focal) return <Image src={src} alt={alt} width={width || 1200} height={height || 900} className="life-original-image"
    sizes="(max-width:767px) 100vw, 65vw" unoptimized={unoptimized} onError={() => setMissing(true)} />
  return <Image src={src} alt={alt} fill sizes="(max-width:767px) 50vw, (max-width:1023px) 33vw, 25vw"
    unoptimized={unoptimized} style={{ objectFit: 'cover', objectPosition: focal }} onError={() => setMissing(true)} />
}

export function LifeTile({ post }: { post: Journal }) {
  const cover = coverOf(post)
  const image = post.type === 'VIDEO' ? post.poster : cover?.url
  return <div className={`life-tile life-tile-${post.type.toLowerCase()}`} style={{ aspectRatio: post.ratio.replace(':', '/') }}>
    {post.type === 'TEXT'
      ? <div className="life-tile-text"><p>{post.textBody || 'Your text appears here.'}</p></div>
      : <LifeImage key={image} src={image || ''} alt={post.type === 'IMAGE' ? cover?.alt || '' : ''} focal={`${post.x}% ${post.y}%`} />}
    <span className="life-category-badge" title={post.category} role="img" aria-label={post.category}><CategoryIcon category={post.category} /></span>
    {post.type === 'IMAGE' && post.media.length > 1 && <span className="life-count" aria-label={`${post.media.length} images`}><Images size={14} aria-hidden="true" />{post.media.length}</span>}
    {post.type === 'VIDEO' && <span className="life-play" role="img" aria-label="Video"><Play size={22} fill="currentColor" /></span>}
  </div>
}

export function LifeCard({ post, category }: { post: LifePost; category?: string }) {
  const href = `/life/${encodeURIComponent(post.id)}${category ? `?category=${encodeURIComponent(category)}` : ''}`
  return <Link className="life-card" href={href} scroll={false} prefetch={false} aria-label={`${post.category}: ${post.caption || post.textBody.slice(0, 90) || (post.type === 'VIDEO' ? 'Video' : 'Photo post')}`}>
    <LifeTile post={post} />
    {post.caption && <p className="life-caption">{post.caption}</p>}
  </Link>
}
