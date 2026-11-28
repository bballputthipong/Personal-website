import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import { isAdmin } from '@/lib/admin-session'
import prisma from '@/lib/prisma'
import { localMediaDir } from '@/lib/local-media'

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[a-f0-9-]{36}$/.test(id)) return new Response(null, { status: 404 })
  if (!await isAdmin()) {
    const url = `/api/life-media/${id}`
    const linked = await prisma.$queryRaw<{ id: string }[]>`
      SELECT id FROM "Life" WHERE published = true
      AND (journal @> ${JSON.stringify({ media: [{ url }] })}::jsonb OR journal @> ${JSON.stringify({ poster: url })}::jsonb) LIMIT 1
    `
    if (!linked.length) return new Response(null, { status: 404 })
  }
  const asset = await prisma.lifeAsset.findUnique({ where: { id } })
  if (!asset) return new Response(null, { status: 404 })
  const headers = new Headers({ 'Content-Type': asset.contentType, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Accept-Ranges': 'bytes' })
  const range = request.headers.get('range')
  try {
    if (asset.location === id) {
      const file = path.join(localMediaDir, id)
      const { size } = await stat(file)
      const match = range ? /^bytes=(\d*)-(\d*)$/.exec(range) : null
      const start = match ? match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2])) : 0
      const end = match?.[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1
      if (range && (!match || !Number.isSafeInteger(start) || start > end || start >= size)) {
        headers.set('Content-Range', `bytes */${size}`)
        return new Response(null, { status: 416, headers })
      }
      if (range) headers.set('Content-Range', `bytes ${start}-${end}/${size}`)
      headers.set('Content-Length', String(end - start + 1))
      return new Response(Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream<Uint8Array>, { status: range ? 206 : 200, headers })
    }
    const source = new URL(asset.location)
    if (source.protocol !== 'https:' || !source.hostname.endsWith('.private.blob.vercel-storage.com')) return new Response(null, { status: 404 })
    const response = await fetch(source, { cache: 'no-store', redirect: 'error', headers: { Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}`, ...(range ? { Range: range } : {}) } })
    for (const name of ['content-length', 'content-range']) {
      const value = response.headers.get(name)
      if (value) headers.set(name, value)
    }
    return new Response(response.body, { status: response.status, headers })
  } catch {
    return new Response(null, { status: 404 })
  }
}
