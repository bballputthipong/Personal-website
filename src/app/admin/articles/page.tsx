import prisma from '@/lib/prisma'
import { deleteArticle } from '@/app/actions/article'
import { ArrowUpRight, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { sectorLabel } from '@/lib/editorial-taxonomy'

export const dynamic = 'force-dynamic'

export default async function AdminArticlesPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const requested = (await searchParams).q
  const q = typeof requested === 'string' ? requested.trim().slice(0, 120) : ''
  const articles = await prisma.article.findMany({
    where: q ? { OR: [{ title: { contains: q, mode: 'insensitive' } }, { category: { contains: q, mode: 'insensitive' } }] } : undefined,
    select: { id: true, title: true, category: true, publishedDate: true },
    orderBy: { createdAt: 'desc' },
  })

  return <div>
    <header className="cms-page-heading">
      <div><h1>Insights</h1><p>Find, edit and review your published articles.</p></div>
      <Link href="/admin/articles/new" className="button button-dark"><Plus size={17} aria-hidden="true" /> New article</Link>
    </header>
    <section className="cms-library" aria-labelledby="cms-article-library">
      <div className="cms-library-top">
        <h2 id="cms-article-library">Articles <span>{articles.length}</span></h2>
        <form action="/admin/articles">
          <label><span className="sr-only">Search articles</span><input type="search" name="q" defaultValue={q} placeholder="Search titles or categories" /></label>
          <button className="button cms-secondary" aria-label="Search"><Search size={17} /></button>
          {q && <Link href="/admin/articles" className="text-link">Clear</Link>}
        </form>
      </div>
      {articles.length ? <ul className="cms-library-list">{articles.map(({ id, title, category, publishedDate }) => <li key={id}>
        <div>
          <p className="kicker">{sectorLabel(category)}</p>
          <h3><Link href={'/admin/articles/' + id + '/edit'}>{title}</Link></h3>
          <time dateTime={publishedDate.toISOString()}>{new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(publishedDate)}</time>
        </div>
        <div className="cms-library-actions">
          <Link href={'/admin/articles/' + id + '/edit'} className="cms-secondary"><Pencil size={15} aria-hidden="true" /> Edit</Link>
          <Link href={'/insights/' + id} target="_blank" rel="noreferrer" className="cms-secondary">View <ArrowUpRight size={15} aria-hidden="true" /></Link>
          <form action={async () => {
            'use server'
            await deleteArticle(id)
          }}>
            <button type="submit" className="cms-delete" aria-label={'Delete ' + title} title="Delete article"><Trash2 size={16} /></button>
          </form>
        </div>
      </li>)}</ul> : <p className="cms-library-empty">{q ? 'No articles match your search.' : 'No articles published yet.'}</p>}
    </section>
  </div>
}
