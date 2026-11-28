import Link from 'next/link'
import { lifeCategories } from '@/lib/life-journal'
import { getJournalPosts } from '@/lib/life-data'
import { getCachedHome } from '@/lib/dataCache'
import { homeDefaults } from '@/lib/home-content'
import { CategoryIcon } from '@/components/life/LifeCard'
import LifeMasonry from '@/components/life/LifeMasonry'

export const metadata = { title: 'Life' }

export default async function LifePage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const [{ category: requested }, copy, posts] = await Promise.all([
    searchParams, getCachedHome().catch(() => homeDefaults), getJournalPosts().catch(() => null),
  ])
  const category = lifeCategories.find((value) => value === requested)
  const feed = posts?.filter((post) => !category || post.category === category).map((post) => ({ ...post, detail: '', legacyContent: undefined, pdfUrl: undefined }))
  return <section className="life-shell">
    <header className="life-header"><h1>{copy.lifePageTitle}</h1><p>{copy.lifePageIntro}</p></header>
    <nav className="life-filters" aria-label="Life categories">
      <Link href="/life" aria-current={!category ? 'page' : undefined}>All</Link>
      {lifeCategories.map((value) => <Link key={value} href={`/life?category=${encodeURIComponent(value)}`} aria-current={category === value ? 'page' : undefined}><CategoryIcon category={value} />{value}</Link>)}
    </nav>
    {feed ? <LifeMasonry key={category || 'all'} category={category} posts={feed} />
      : <p className="empty-note" role="status">The journal could not be loaded. <Link href="/life" className="text-link">Try again</Link></p>}
  </section>
}
