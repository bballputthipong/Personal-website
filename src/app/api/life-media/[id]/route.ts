import { createReadStream } from 'node:fs'
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import { unstable_cache } from 'next/cache'
import sharp from 'sharp'
import { lifeThumbnailWidths } from '@/lib/life-thumbnails'
import { isAdmin } from '@/lib/admin-session'
import prisma from '@/lib/prisma'
import { localMediaDir } from '@/lib/local-media'

type Asset = { id: string; location: string; contentType: string }

function blobSource(location: string) {
  const url = URL.canParse(location) ? new URL(location) : null
  return url?.protocol === 'https:' && !url.username && !url.password && !url.port && url.hostname.endsWith('.private.blob.vercel-storage.com') ? url : null
}

function fetchBlob(source: URL, range?: string | null) {
  return fetch(source, { cache: 'no-store', redirect: 'error', headers: {
    Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}`, ...(range ? { Range: range } : {}),
  } })
}

const thumbnail = unstable_cache(async (id: string, location: string, width: number) => {
  let input: Buffer
  if (location === id) {
    input = await readFile(path.join(localMediaDir, id))
  } else {
    const source = blobSource(location)
    if (!source) throw Error('Unsupported image source')
    const response = await fetchBlob(source)
    if (!response.ok) throw Error('Image unavailable')
    input = Buffer.from(await response.arrayBuffer())
  }
  const bytes = await sharp(input, { limitInputPixels: 50_000_000 }).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer()
  return bytes.toString('base64')
}, ['life-feed-thumbnails-v1'], { revalidate: 3600 })

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[a-f0-9-]{36}$/.test(id)) return new Response(null, { status: 404 })
  const url = `/api/life-media/${id}`
  const asset = await isAdmin()
    ? await prisma.lifeAsset.findUnique({ where: { id } })
    : (await prisma.$queryRaw<Asset[]>`
        SELECT asset.id, asset.location, asset."contentType" FROM "LifeAsset" asset
        WHERE asset.id = ${id} AND EXISTS (
          SELECT 1 FROM "Life" WHERE published = true
          AND (journal @> ${JSON.stringify({ media: [{ url }] })}::jsonb OR journal @> ${JSON.stringify({ poster: url })}::jsonb)
        )
      `)[0]
  if (!asset) return new Response(null, { status: 404 })
  const headers = new Headers({ 'Content-Type': asset.contentType, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Accept-Ranges': 'bytes' })
  const range = request.headers.get('range')
  const requestedWidth = new URL(request.url).searchParams.get('w')
  const width = lifeThumbnailWidths.find((size) => String(size) === requestedWidth)
  if (width && !range && asset.contentType.startsWith('image/')) {
    const etag = `"life-thumb-${id}-${width}-v1"`
    const thumbnailHeaders = new Headers({ 'Content-Type': 'image/webp', 'Cache-Control': 'private, no-cache', 'X-Content-Type-Options': 'nosniff', ETag: etag })
    if (request.headers.get('if-none-match') === etag) return new Response(null, { status: 304, headers: thumbnailHeaders })
    try {
      const bytes = Buffer.from(await thumbnail(id, asset.location, width), 'base64')
      return new Response(new Uint8Array(bytes), { headers: thumbnailHeaders })
    } catch {
      // Keep the original available when an image cannot be resized.
    }
  }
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
    const source = blobSource(asset.location)
    if (!source) return new Response(null, { status: 404 })
    const response = await fetchBlob(source, range)
    for (const name of ['content-length', 'content-range']) {
      const value = response.headers.get(name)
      if (value) headers.set(name, value)
    }
    return new Response(response.body, { status: response.status, headers })
  } catch {
    return new Response(null, { status: 404 })
  }
}
