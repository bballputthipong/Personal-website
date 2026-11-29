import Link from 'next/link'
import { Suspense } from 'react'
import { lifeCategories, type LifeCategory } from '@/lib/life-journal'
import { getLifePage } from '@/lib/life-data'
import { getCachedHome } from '@/lib/dataCache'
import { homeDefaults } from '@/lib/home-content'
import { CategoryIcon } from '@/components/life/LifeCard'
import LifeMasonry from '@/components/life/LifeMasonry'
import LifeSkeleton from '@/components/life/LifeSkeleton'

export const metadata = { title: 'Life' }

async function LifeHeading() {
  const copy = await getCachedHome().catch(() => homeDefaults)
  return <header className="life-header"><h1>{copy.lifePageTitle}</h1><p>{copy.lifePageIntro}</p></header>
}

async function LifeFeed({ category }: { category?: LifeCategory }) {
  const page = await getLifePage(category).catch(() => null)
  return page ? <LifeMasonry category={category} posts={page.posts} nextOffset={page.nextOffset} /> :
    <p className="empty-note" role="status">The journal could not be loaded. <Link href="/life" className="text-link">Try again</Link></p>
}

export default async function LifePage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category: requested } = await searchParams
  const category = lifeCategories.find((value) => value === requested)
  return <section className="life-shell">
    <Suspense fallback={<header className="life-header"><h1>{homeDefaults.lifePageTitle}</h1><p>{homeDefaults.lifePageIntro}</p></header>}>
      <LifeHeading />
    </Suspense>
    <nav className="life-filters" aria-label="Life categories">
      <Link href="/life" aria-current={!category ? 'page' : undefined}>All</Link>
      {lifeCategories.map((value) => <Link key={value} href={`/life?category=${encodeURIComponent(value)}`} aria-current={category === value ? 'page' : undefined}><CategoryIcon category={value} />{value}</Link>)}
    </nav>
    <Suspense key={category || 'all'} fallback={<LifeSkeleton />}><LifeFeed category={category} /></Suspense>
  </section>
}
