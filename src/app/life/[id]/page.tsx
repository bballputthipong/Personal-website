import LifePostRoute from '@/components/life/LifePostRoute'

export default function PostPage(props: { params: Promise<{ id: string }>; searchParams: Promise<{ category?: string }> }) {
  return <LifePostRoute {...props} />
}
