import { NextRequest, NextResponse } from 'next/server'
import { head } from '@vercel/blob'

/**
 * Proxy route for serving private Vercel Blob files.
 * Private Blob URLs return 403 when accessed directly from browsers.
 * This route fetches the file server-side (with the BLOB_READ_WRITE_TOKEN)
 * and streams it to the client with the correct Content-Type.
 *
 * Usage: /api/blob?url=https://...private.blob.vercel-storage.com/...
 */
export async function GET(request: NextRequest) {
    const blobUrl = request.nextUrl.searchParams.get('url')

    if (!blobUrl) {
        return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 })
    }

    // Only allow our own Vercel Blob domain
    if (!blobUrl.includes('blob.vercel-storage.com')) {
        return NextResponse.json({ error: 'Invalid blob URL' }, { status: 403 })
    }

    try {
        // head() fetches metadata using the token from env — this authenticates the request
        const metadata = await head(blobUrl)

        // Now fetch the actual file content with the Authorization header
        const token = process.env.BLOB_READ_WRITE_TOKEN
        const response = await fetch(blobUrl, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
        })

        if (!response.ok) {
            return NextResponse.json({ error: 'Blob fetch failed' }, { status: response.status })
        }

        const contentType = metadata.contentType || 'application/octet-stream'
        const data = await response.arrayBuffer()

        return new NextResponse(data, {
            status: 200,
            headers: {
                'Content-Type': contentType,
                'Content-Disposition': contentType === 'application/pdf'
                    ? `inline; filename="${metadata.pathname?.split('/').pop() || 'file.pdf'}"`
                    : 'inline',
                'Cache-Control': 'private, max-age=3600',
            },
        })
    } catch (error: any) {
        console.error('Blob proxy error:', error)
        return NextResponse.json({ error: error.message }, { status: 500 })
    }
}
