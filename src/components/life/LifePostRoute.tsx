import { notFound } from 'next/navigation'
import { getJournalPosts } from '@/lib/life-data'
import { lifeCategories } from '@/lib/life-journal'
import LifeViewer from './LifeViewer'

export default async function LifePostRoute({ params, searchParams, modal }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ category?: string }>; modal?: boolean
}) {
  const [{ id }, { category: query }, posts] = await Promise.all([params, searchParams, getJournalPosts()])
  const post = posts.find((entry) => entry.id === id)
  if (!post) notFound()
  const category = lifeCategories.find((value) => value === query && value === post.category)
  const pool = category ? posts.filter((entry) => entry.category === category) : posts
  const index = pool.findIndex((entry) => entry.id === id)
  return <LifeViewer post={post} previous={pool[index - 1]?.id} next={pool[index + 1]?.id} category={category} modal={modal} />
}
