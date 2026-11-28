import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import prisma from '@/lib/prisma'
import { requireAdmin } from '@/lib/admin-session'
import { deleteLife } from '@/app/actions/life'
import { toLifePost } from '@/lib/life-journal'
import { LifeTile } from '@/components/life/LifeCard'
import AdminLifeForm from './AdminLifeForm'

export const dynamic = 'force-dynamic'

export default async function AdminLifePage({ searchParams }: { searchParams: Promise<{ edit?: string; new?: string; q?: string; status?: string }> }) {
  await requireAdmin()
  const [params, records] = await Promise.all([searchParams, prisma.life.findMany({ include: { categories: { include: { category: true } } }, orderBy: { updatedAt: 'desc' } })])
  const editing = records.find(({ id }) => id === params.edit)
  if (params.edit && !editing) notFound()
  const query = typeof params.q === 'string' ? params.q.trim().toLowerCase() : ''
  const posts = records.map((record) => ({ ...toLifePost(record), published: record.published }))
    .filter((post) => (!query || [post.caption, post.textBody, post.category].some((text) => text.toLowerCase().includes(query))) &&
      (params.status === 'draft' ? !post.published : params.status === 'published' ? post.published : true))
  const editingPost = editing ? toLifePost(editing) : undefined
  return <div className="project-cms">
    <div className="section-heading"><h1>{editing ? 'Edit Life post' : params.new ? 'New Life post' : 'Life journal'}</h1>
      {editing || params.new ? <Link href="/admin/life" className="text-link">Back to posts</Link> : <Link href="/admin/life?new=1" className="button button-dark">New post</Link>}
    </div>
    {(editing || params.new) ? <>
      <AdminLifeForm initial={editingPost ? { type: editingPost.type, category: editingPost.category, ratio: editingPost.ratio, caption: editingPost.caption,
        detail: editingPost.detail || (editingPost.legacyContent && editingPost.type === 'IMAGE' ? editingPost.textBody : ''), textBody: editingPost.textBody,
        media: editingPost.media, coverId: editingPost.coverId, poster: editingPost.poster, x: editingPost.x, y: editingPost.y } : undefined} id={editing?.id} published={editing?.published} key={editing?.id || 'new'} />
      {editing && <details className="project-cms-delete"><summary>Delete post</summary><p>This permanently removes the post.</p><form action={async () => {
        'use server'
        await deleteLife(editing.id)
        redirect('/admin/life')
      }}><button className="button project-cms-secondary">Confirm permanent deletion</button></form></details>}
    </> : <>
      <form className="filter-bar" action="/admin/life">
        <label className="filter-search">Search posts<input name="q" type="search" defaultValue={query} /></label>
        <label>Status<select name="status" defaultValue={params.status || ''}><option value="">All statuses</option><option value="published">Published</option><option value="draft">Drafts</option></select></label>
        <button className="button button-dark">Filter</button>
      </form>
      {posts.length ? <div className="project-cms-list life-admin-list">{posts.map((post) => <article key={post.id}>
        <div className="life-admin-thumb"><LifeTile post={post} /></div>
        <div><p className="kicker">{post.type} · {post.category} · {post.published ? 'Published' : 'Draft'}</p><p className="life-caption">{post.caption || post.textBody || 'Untitled post'}</p><time dateTime={post.date}>{post.date.slice(0,10)}</time></div>
        <Link href={`/admin/life?edit=${post.id}`} className="text-link">Edit</Link>
      </article>)}</div> : <p className="empty-note">No matching posts.</p>}
    </>}
  </div>
}
