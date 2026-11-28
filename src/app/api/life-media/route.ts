import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { put } from '@vercel/blob'
import { isAdmin } from '@/lib/admin-session'
import prisma from '@/lib/prisma'
import { localMediaDir } from '@/lib/local-media'

const formats: Record<string, string> = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', heif: 'image/avif' }

export async function POST(request: Request) {
  if (!await isAdmin()) return Response.json({ error: 'Sign in first.' }, { status: 401 })
  try {
    const data = await request.formData()
    const file = data.get('file')
    const video = data.get('kind') === 'video'
    if (!(file instanceof File) || !file.size || file.size > 25 * 1024 * 1024) return Response.json({ error: 'Choose a file up to 25 MB.' }, { status: 400 })
    const bytes = Buffer.from(await file.arrayBuffer())
    const image = !video ? await sharp(bytes).metadata().catch(() => null) : null
    const mp4 = bytes.length >= 12 && bytes.toString('ascii', 4, 8) === 'ftyp' && bytes.toString('ascii', 8, 12) !== 'qt  '
    const webm = bytes.length >= 4 && bytes.readUInt32BE(0) === 0x1a45dfa3 && bytes.subarray(0, 128).includes(Buffer.from('webm'))
    const contentType = video
      ? (file.type === 'video/mp4' && mp4 ? 'video/mp4' : file.type === 'video/webm' && webm ? 'video/webm' : null)
      : (image?.format && formats[image.format] === file.type ? file.type : null)
    if (!contentType) return Response.json({ error: video ? 'Choose a valid MP4 or WebM video.' : 'Choose a valid JPG, PNG, WebP, GIF or AVIF image.' }, { status: 415 })
    const payload = video ? bytes : await sharp(bytes, { animated: image?.format === 'gif' }).rotate().webp({ quality: 88 }).toBuffer()
    const storedType = video ? contentType : 'image/webp'
    const id = randomUUID()
    let location: string = id
    if (process.env.LOCAL_PREVIEW === '1') {
      await mkdir(localMediaDir, { recursive: true })
      await writeFile(path.join(localMediaDir, id), payload)
    } else {
      const blob = await put(`life-journal/${id}`, payload, { access: 'private', contentType: storedType })
      location = blob.url
    }
    await prisma.lifeAsset.create({ data: { id, contentType: storedType, location } })
    return Response.json({ id, url: `/api/life-media/${id}`, alt: '', width: image?.width, height: image?.height })
  } catch {
    return Response.json({ error: 'The file could not be uploaded. Try again.' }, { status: 500 })
  }
}
