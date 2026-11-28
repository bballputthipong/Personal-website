import Link from 'next/link'
import { StoryCard } from './Editorial'
import { EditorialSpread } from './EditorialSpread'
import { sectorHref, sectorLabel, type Sector } from '@/lib/editorial-taxonomy'
import { editorialLanguage } from '@/lib/editorial-language'

export type ArchiveFilters = { q?: string; category?: string; section?: string; page?: string }
type Story = { id: string; title: string; summary: string; category: string; image?: string | null; date: Date | string; categories: string[]; sections?: string[]; tags: string[]; sample?: boolean }
const pageSize = 12

export function Archive({ title, intro, stories, categories, sectors, sectorIntros, filters, base }: {
  title: string; intro: string; stories: Story[]; categories: string[]; sectors?: Sector[]; sectorIntros?: Record<string, string>; filters: ArchiveFilters; base: '/insights' | '/life'
}) {
  const q = typeof filters.q === 'string' ? filters.q.trim().slice(0, 200) : ''
  const suppliedCategory = typeof filters.category === 'string' ? filters.category : ''
  const aliases: Record<string, [string, string?]> = {
    macroeconomics: ['ECONOMICS', 'Macroeconomics'],
    'financial markets': ['MARKETS'],
    'technology & ai': ['TECH & AI'],
    strategy: ['BUSINESS STRATEGY'],
  }
  const matchingSector = sectors?.find(({ name }) => name.toLowerCase() === suppliedCategory.toLowerCase())
  const alias = sectors?.length && !matchingSector && Object.hasOwn(aliases, suppliedCategory.toLowerCase()) ? aliases[suppliedCategory.toLowerCase()] : undefined
  const category = matchingSector?.name ?? alias?.[0] ?? suppliedCategory
  const requestedSection = typeof filters.section === 'string' ? filters.section : alias?.[1] ?? ''
  const scopedSectors = category ? sectors?.filter(({ name }) => name === category) : sectors
  const sections = scopedSectors?.flatMap(({ sections }) => sections.map(({ name }) => name)) ?? []
  const section = !category || sections.includes(requestedSection) ? requestedSection : ''
  const words = q.toLowerCase().trim().split(/\s+/).filter(Boolean)
  const inSector = (name: string) => name.toLowerCase() === category.toLowerCase()
  const results = stories.filter((story) => {
    const topics = [story.category, ...story.categories]
    const searchable = [story.title, story.summary, ...topics, ...(story.sections ?? []), ...story.tags].join(' ').toLowerCase()
    return (!category || topics.some(inSector)) && (!section || story.sections?.includes(section)) && words.every((word) => searchable.includes(word))
  })
  if (category) results.sort((a, b) => Number(inSector(b.category)) - Number(inSector(a.category)))
  const pageCount = Math.max(1, Math.ceil(results.length / pageSize))
  const page = Math.min(pageCount, Math.max(1, Number.parseInt(filters.page ?? '1', 10) || 1))
  const visible = results.slice((page - 1) * pageSize, page * pageSize)
  const active = Boolean(q || category || section)
  const selectedSector = scopedSectors?.find(({ name }) => name === category)
  const sectorIntro = selectedSector && sectorIntros?.[selectedSector.name.toUpperCase()]
  const heading = selectedSector ? sectorLabel(selectedSector.name) : title
  const description = selectedSector ? sectorIntro : intro
  const editionLabel = section || (q ? 'Search results' : selectedSector ? 'Latest articles' : category ? sectorLabel(category) : 'Latest insights')
  const categoryOptions = [...new Set([...(category ? [category] : []), ...categories])].sort()
  const sectionOptions = [...new Set([...(section ? [section] : []), ...sections])].sort()

  function hrefForPage(next: number) {
    const params = new URLSearchParams({ page: String(next) })
    if (q) params.set('q', q)
    if (category) params.set('category', category)
    if (section) params.set('section', section)
    return `${base}?${params}`
  }

  return <>
    <header className="shell edition-masthead" data-sector={selectedSector ? '' : undefined}>
      <h1 lang={editorialLanguage(heading)}>{heading}</h1>
      {description && <p lang={editorialLanguage(description)}>{description}</p>}
    </header>
    <div className={`shell archive-content${base === '/insights' ? ' insights-edition' : ''}`}>
      {sectors && sectors.length > 0 && <nav className="sector-filter" aria-label="Filter by sector">
        <Link href={sectorHref(undefined, undefined, q)} aria-current={!category && !section ? 'page' : undefined} prefetch={false}>All sectors</Link>
        {sectors.map(({ name }) => <Link key={name} href={sectorHref(name, undefined, q)} aria-current={name === category ? 'page' : undefined} prefetch={false}>{sectorLabel(name)}</Link>)}
      </nav>}
      <form action={base} key={JSON.stringify([category, section, q])} className="filter-bar">
        <label className="filter-search">Search<input type="search" name="q" defaultValue={q} placeholder="Search titles and topics" /></label>
        {sectors?.length ? <input type="hidden" name="category" value={category} /> : <label>Category<select name="category" defaultValue={category}>
          <option value="">All categories</option>
          {categoryOptions.map((item) => <option key={item}>{item}</option>)}
        </select></label>}
        {sectionOptions.length > 0 && <label>Section<select name="section" defaultValue={section}>
          <option value="">All sections</option>
          {sectionOptions.map((item) => <option key={item}>{item}</option>)}
        </select></label>}
        <button className="button button-dark">Apply filters</button>
        {(q || section) && <Link href={selectedSector ? sectorHref(category) : base} className="text-link">Clear filters</Link>}
      </form>
      {active && <p className="archive-count">{results.length} {results.length === 1 ? 'result' : 'results'}</p>}
      {results.length === 0 ? <p className="empty-note">{q || section ? 'No stories match these filters.' : selectedSector ? 'There are no articles in this sector yet.' : 'New stories will appear here.'}</p> :
        base === '/insights' ? <EditorialSpread stories={visible} label={editionLabel} priority /> :
          <div className="archive-grid">{visible.map((story, index) => <StoryCard key={story.id} href={`${base}/${story.id}`} priority={index === 0} {...story} />)}</div>}
      {pageCount > 1 && <nav className="archive-pagination" aria-label="Archive pages">
        {page > 1 && <Link className="text-link" href={hrefForPage(page - 1)}>Previous</Link>}
        <span>Page {page} of {pageCount}</span>
        {page < pageCount && <Link className="text-link" href={hrefForPage(page + 1)}>Next</Link>}
      </nav>}
    </div>
  </>
}
