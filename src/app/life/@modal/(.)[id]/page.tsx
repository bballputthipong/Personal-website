import LifePostRoute from '@/components/life/LifePostRoute'

export default function Modal(props: { params: Promise<{ id: string }>; searchParams: Promise<{ category?: string }> }) {
  return <LifePostRoute {...props} modal />
}
