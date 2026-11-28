import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/prisma'
import { deletePortfolio } from '@/app/actions/portfolio'
import { requireAdmin } from '@/lib/admin-session'
import AdminPortfolioForm from './AdminPortfolioForm'

export const dynamic = 'force-dynamic'

type Params = { edit?: string; new?: string; q?: string; status?: string }

export default async function AdminPortfolioPage({ searchParams }: { searchParams: Promise<Params> }) {
  await requireAdmin()
  const [{ edit, new: create, q, status }, projects] = await Promise.all([
    searchParams,
    prisma.portfolio.findMany({ orderBy: { updatedAt: 'desc' } }),
  ])
  const selected = typeof edit === 'string' ? projects.find(({ id }) => id === edit) : undefined
  if (edit && !selected) notFound()
  const categories = [...new Set(projects.map(({ category }) => category))].sort()
  const query = typeof q === 'string' ? q.trim().slice(0, 200) : ''
  const visible = projects.filter(({ projectName, category, published }) =>
    (!query || `${projectName} ${category}`.toLowerCase().includes(query.toLowerCase())) &&
    (status === 'draft' ? !published : status === 'published' ? published : true))

  return <div className="project-cms">
    <div className="section-heading">
      <div>
        <p className="kicker">Content management</p>
        <h1>{selected ? 'Edit project' : create ? 'New project' : 'Projects & Research'}</h1>
      </div>
      {selected || create ? <Link href="/admin/portfolio" className="text-link">Back to projects</Link> : <Link className="button button-dark" href="/admin/portfolio?new=1">New project</Link>}
    </div>
    {selected || create ? <>
      {selected && <p className="project-cms-hint">{selected.published ? 'Published' : 'Draft'} · {selected.projectName}</p>}
      <AdminPortfolioForm project={selected} categories={categories} key={selected?.id ?? 'new'} />
      {selected && <details className="project-cms-delete">
        <summary>Delete project</summary>
        <p>Deleting this project permanently removes its content.</p>
        <form action={async () => {
          'use server'
          await deletePortfolio(selected.id)
          const { redirect } = await import('next/navigation')
          redirect('/admin/portfolio')
        }}><button className="button project-cms-secondary">Confirm permanent deletion</button></form>
      </details>}
    </> : <>
      <form action="/admin/portfolio" className="filter-bar">
        <label className="filter-search">Search projects<input name="q" type="search" defaultValue={query} placeholder="Title or category" /></label>
        <label>Status<select name="status" defaultValue={status === 'draft' || status === 'published' ? status : ''}>
          <option value="">All statuses</option><option value="published">Published</option><option value="draft">Draft</option>
        </select></label>
        <button className="button button-dark">Filter</button>
      </form>
      <p className="archive-count">{visible.length} {visible.length === 1 ? 'project' : 'projects'}</p>
      <div className="project-cms-list">{visible.map((project) => <article key={project.id}>
        <div>
          <p className="kicker">{project.published ? 'Published' : 'Draft'}{project.featured ? ' · Featured' : ''} · {project.category}</p>
          <h2><Link href={`/admin/portfolio?edit=${project.id}`}>{project.projectName}</Link></h2>
          <p className="project-excerpt">{project.summary || project.problemStatement}</p>
        </div>
        <Link className="text-link" href={`/admin/portfolio?edit=${project.id}`}>Edit</Link>
      </article>)}</div>
      {visible.length === 0 && <p className="empty-note">No matching projects.</p>}
    </>}
  </div>
}
