import Link from 'next/link'
import { editorialLanguage } from '@/lib/editorial-language'
import { EditorialImage } from './Editorial'

export type EditorialEntry = {
  id: string
  category: string
  title: string
  summary: string
  image?: string | null
  date?: Date | string
  sample?: boolean
}

export function EditorialEntryLink({ story, variant, priority = false }: { story: EditorialEntry; variant: 'lead' | 'brief' | 'tile'; priority?: boolean }) {
  const date = story.date ? new Date(story.date) : null
  const sizes = variant === 'lead' ? '(max-width: 760px) 100vw, 53vw' : variant === 'brief' ? '(max-width: 480px) 24vw, 150px' : '(max-width: 680px) 40vw, 31vw'
  return (
    <article className={`editorial-entry editorial-entry-${variant}${story.image ? '' : ' editorial-entry-text'}`}>
      <Link href={`/insights/${story.id}`} prefetch={false} className="editorial-entry-link">
        {story.image && <div className="editorial-entry-art"><EditorialImage src={story.image} alt="" sizes={sizes} priority={priority} /></div>}
        <div className="editorial-entry-copy">
          <p className="kicker">{story.category}{story.sample && ' · Sample article'}</p>
          <h3 lang={editorialLanguage(story.title)}>{story.title}</h3>
          {story.summary && <p className="editorial-entry-summary" lang={editorialLanguage(story.summary)}>{story.summary}</p>}
          {date && Number.isFinite(date.getTime()) && <time dateTime={date.toISOString()}>{new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(date)}</time>}
        </div>
      </Link>
    </article>
  )
}

export function EditorialSpread({ stories, label, priority = false }: { stories: EditorialEntry[]; label: string; priority?: boolean }) {
  const [lead, ...rest] = stories
  if (!lead) return null
  const secondary = rest.slice(0, 3)
  const remainder = rest.slice(3)

  return (
    <section className="editorial-section" aria-labelledby="edition-label">
      <h2 id="edition-label">{label}</h2>
      <div className={`editorial-spread${secondary.length ? '' : ' editorial-spread-single'}`}>
        <EditorialEntryLink story={lead} variant="lead" priority={priority} />
        {secondary.length > 0 && <div className="editorial-briefs">
          {secondary.map((story) => <EditorialEntryLink key={story.id} story={story} variant="brief" />)}
        </div>}
      </div>
      {remainder.length > 0 && <div className="editorial-tiles">
        {remainder.map((story) => <EditorialEntryLink key={story.id} story={story} variant="tile" />)}
      </div>}
    </section>
  )
}
