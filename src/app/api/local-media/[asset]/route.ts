import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { localMediaDir, mediaTypes } from '@/lib/local-media'

export async function GET(_request: Request, { params }: { params: Promise<{ asset: string }> }) {
  const { asset } = await params
  if (process.env.LOCAL_PREVIEW !== '1' || !/^[a-f0-9-]{36}\.(jpg|png|webp|avif|gif|pdf)$/.test(asset)) {
    return new Response(null, { status: 404 })
  }
  const type = mediaTypes[path.extname(asset).slice(1)]
  try {
    return new Response(new Uint8Array(await readFile(path.join(localMediaDir, asset))), {
      headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=86400', 'X-Content-Type-Options': 'nosniff' },
    })
  } catch {
    return new Response(null, { status: 404 })
  }
}
