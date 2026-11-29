import { notFound } from 'next/navigation'
import { getLifePostContext } from '@/lib/life-data'
import LifeViewer from './LifeViewer'

export default async function LifePostRoute({ params, searchParams, modal }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ category?: string }>; modal?: boolean
}) {
  const [{ id }, { category: query }] = await Promise.all([params, searchParams])
  const context = await getLifePostContext(id, query)
  if (!context) notFound()
  return <LifeViewer {...context} modal={modal} />
}
