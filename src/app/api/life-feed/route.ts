import { getLifePage, lifePageSize } from '@/lib/life-data'
import { lifeCategories } from '@/lib/life-journal'

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams
  const requested = query.get('category')
  const category = lifeCategories.find((name) => name === requested)
  const offset = Number(query.get('offset'))
  if ((requested && !category) || !Number.isSafeInteger(offset) || offset < 0 || offset % lifePageSize) {
    return Response.json({ error: 'Invalid feed page.' }, { status: 400 })
  }
  return Response.json(await getLifePage(category, offset), { headers: { 'Cache-Control': 'no-store' } })
}
