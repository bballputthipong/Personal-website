import { put } from '@vercel/blob';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    try {
        const formData = await request.formData()
        const file = formData.get('image') as File | null

        if (!file) {
            return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
        }

        const filename = `img_${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`

        const blob = await put(`articles/${filename}`, file, { access: 'private' });

        return NextResponse.json({ url: blob.url })
    } catch (e) {
        console.error('Error during image upload:', e)
        return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
    }
}
