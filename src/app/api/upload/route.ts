import { put } from '@vercel/blob';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const formData = await request.formData()
        const file = formData.get('file') as File | null
        const prefix = (formData.get('prefix') as string) || 'uploads'

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
        }

        const filename = `${prefix}_${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`

        const blob = await put(`${prefix}/${filename}`, file, {
            access: 'private',
            contentType: file.type || 'application/octet-stream'
        } as any);

        return NextResponse.json({ url: `/api/blob?url=${blob.url}` })
    } catch (e: any) {
        console.error('Error during file upload:', e)
        return NextResponse.json({ error: e.message || String(e) }, { status: 500 })
    }
}
