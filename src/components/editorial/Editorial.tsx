import Image from 'next/image'
import Link from 'next/link'
import { editorialLanguage } from '@/lib/editorial-language'

export function EditorialImage({ src, alt, sizes, priority = false }: { src: string; alt: string; sizes: string; priority?: boolean }) {
  const optimizable = (src.startsWith('/') && !src.startsWith('/api/')) || /^https:\/\/(images\.unsplash\.com|[^/]+\.public\.blob\.vercel-storage\.com)\//.test(src)
  return <Image src={src} alt={alt} fill sizes={sizes} preload={priority} unoptimized={!optimizable} />
}

export function PageHeading({ label, title, summary }: { label?: string; title: string; summary?: string }) {
  return (
    <header className="page-heading">
      <div className="shell">
        {label && <p className="kicker">{label}</p>}
        <h1 lang={editorialLanguage(title)}>{title}</h1>
        {summary && <p className="heading-summary" lang={editorialLanguage(summary)}>{summary}</p>}
      </div>
    </header>
  )
}

export function StoryCard({ href, title, summary, image, category, date, priority = false, sample = false }: {
  href: string; title: string; summary: string; image?: string | null; category: string; date?: Date | string; priority?: boolean; sample?: boolean
}) {
  const published = date ? new Date(date) : null
  return (
    <article className="story-card">
      <Link href={href} prefetch={false} className="story-link">
        {image && <div className="story-image"><EditorialImage src={image} alt="" priority={priority} sizes="(max-width: 560px) 100vw, (max-width: 900px) 48vw, 30vw" /></div>}
        <div className="story-copy">
          <p className="kicker">{category}{sample ? ' · Sample article' : ''}</p>
          <h3 lang={editorialLanguage(title)}>{title}</h3>
          {summary && <p className="story-summary" lang={editorialLanguage(summary)}>{summary}</p>}
          {published && Number.isFinite(published.getTime()) && <time dateTime={published.toISOString()}>{new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(published)}</time>}
        </div>
      </Link>
    </article>
  )
}
