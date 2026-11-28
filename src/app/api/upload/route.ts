import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { put } from '@vercel/blob'
import { NextResponse } from 'next/server'
import { isAdmin } from '@/lib/admin-session'
import { localMediaDir, mediaTypes } from '@/lib/local-media'

export async function POST(request: Request) {
    if (!await isAdmin()) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })
    try {
        const formData = await request.formData()
        const file = formData.get('file')
        if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: 'No file uploaded.' }, { status: 400 })
        if (file.size > 25 * 1024 * 1024) return NextResponse.json({ error: 'Files must be 25 MB or smaller.' }, { status: 413 })

        const extension = Object.keys(mediaTypes).find((type) => mediaTypes[type] === file.type)
        if (!extension) return NextResponse.json({ error: 'Upload a JPEG, PNG, WebP, AVIF, GIF or PDF.' }, { status: 415 })

        const name = `${randomUUID()}.${extension}`
        if (process.env.LOCAL_PREVIEW === '1') {
            await mkdir(localMediaDir, { recursive: true })
            await writeFile(path.join(localMediaDir, name), Buffer.from(await file.arrayBuffer()))
            return NextResponse.json({ url: `/api/local-media/${name}` })
        }

        const requestedPrefix = String(formData.get('prefix') ?? 'uploads')
        const prefix = /^[a-zA-Z0-9_-]{1,30}$/.test(requestedPrefix) ? requestedPrefix : 'uploads'
        const blob = await put(`${prefix}/${name}`, file, { access: 'private', contentType: file.type })
        return NextResponse.json({ url: `/api/blob?url=${encodeURIComponent(blob.url)}` })
    } catch (error) {
        console.error('File upload failed:', error)
        return NextResponse.json({ error: 'File upload failed.' }, { status: 500 })
    }
}
