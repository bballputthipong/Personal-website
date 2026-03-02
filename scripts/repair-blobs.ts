import { PrismaClient } from '@prisma/client'
import { put } from '@vercel/blob'
import fs from 'fs/promises'
import path from 'path'

const prisma = new PrismaClient()

async function findLocalFile(filename: string): Promise<Buffer | null> {
    const searchPaths = [
        path.join(process.cwd(), 'public', 'uploads', filename),
        path.join(process.cwd(), 'public', 'images', 'dataset', filename),
        path.join(process.cwd(), 'public', 'uploads', 'articles', filename),
        path.join(process.cwd(), 'public', 'uploads', 'portfolio', filename),
        path.join(process.cwd(), 'public', 'uploads', 'life', filename),
    ];

    // Also try decoding URI component
    const decoded = decodeURIComponent(filename);
    searchPaths.push(
        path.join(process.cwd(), 'public', 'uploads', decoded),
        path.join(process.cwd(), 'public', 'images', 'dataset', decoded)
    );

    for (const p of searchPaths) {
        try {
            return await fs.readFile(p);
        } catch (e) {
            // ignore
        }
    }
    return null;
}

async function uploadAndGetUrl(oldUrl: string | null, type: 'image' | 'pdf'): Promise<string | null> {
    if (!oldUrl) return null;
    // Extract filename from URL
    const parts = oldUrl.split('/');
    let filename = parts[parts.length - 1];

    // Remove query params if any
    filename = filename.split('?')[0];

    // Clean up Vercel blob prefixes (e.g., img_TIMESTAMP_filename-HASH.ext)
    // Actually, just find the original filename if possible, or try to find it locally
    console.log(`Looking for: ${filename}`);
    let buffer = await findLocalFile(filename);

    // If it's a Vercel blob formatted name, maybe we can strip "pdf_123456_" and "-hash.ext"
    if (!buffer) {
        const cleanNameMatch = filename.match(/_(.+?)-[a-zA-Z0-9]+\.[a-zA-Z0-9]+$/);
        if (cleanNameMatch && cleanNameMatch[1]) {
            // reconstruct .pdf or .jpg
            const ext = filename.split('.').pop()
            const attempt = cleanNameMatch[1] + '.' + ext;
            console.log(`  Fallback attempt: ${attempt}`);
            buffer = await findLocalFile(attempt);
        }
    }

    if (!buffer) {
        // another fallback for spaces / URL encoding
        const noExt = filename.replace(/\.(jpeg|jpg|png|pdf)$/i, '');
        if (noExt === 'Analysis%20Of%20Economic%20Factors%20Affecting%20SET%20Index') {
            buffer = await findLocalFile('Analysis Of Economic Factors Affecting SET Index.pdf');
        }
        if (noExt === 'Lalamove%20') {
            buffer = await findLocalFile('Lalamove .pdf');
        }
        if (noExt === 'NTMs%20research%20progress%20report%20(1)') {
            buffer = await findLocalFile('NTMs research progress report (1).pdf');
        }
    }

    if (!buffer) {
        console.error(`❌ Could not find local file for ${oldUrl}`);
        return oldUrl; // return original if we can't fix it
    }

    const contentType = type === 'pdf' ? 'application/pdf' : 'image/jpeg';
    const prefix = type === 'pdf' ? 'pdf_' : 'img_';
    const cleanFn = filename.replace(/[^a-zA-Z0-9.]/g, '_');

    console.log(`✅ Found local file. Uploading to Vercel Blob...`);
    const blob = await put(`repair/${prefix}${Date.now()}_${cleanFn}`, buffer, {
        access: 'public',
        contentType,
        token: process.env.BLOB_READ_WRITE_TOKEN
    });

    console.log(`   -> New URL: ${blob.url}`);
    return blob.url;
}

async function main() {
    console.log("Starting Blob Repair Script...");

    // 1. Articles
    const articles = await prisma.article.findMany();
    for (const a of articles) {
        let updated = false;
        let newCover = a.coverImageUrl;
        let newPdf = a.pdfUrl;

        if (a.coverImageUrl && (a.coverImageUrl.includes('supabase.co') || a.coverImageUrl.includes('404'))) {
            newCover = await uploadAndGetUrl(a.coverImageUrl, 'image');
            updated = true;
        }
        if (a.pdfUrl && (a.pdfUrl.includes('supabase.co') || a.pdfUrl.includes('404') || a.pdfUrl.includes('vercel-storage'))) {
            newPdf = await uploadAndGetUrl(a.pdfUrl, 'pdf');
            updated = true;
        }

        if (updated) {
            await prisma.article.update({
                where: { id: a.id },
                data: { coverImageUrl: newCover, pdfUrl: newPdf }
            });
            console.log(`Updated Article: ${a.title}`);
        }
    }

    // 2. Portfolios
    const portfolios = await prisma.portfolio.findMany();
    for (const p of portfolios) {
        if (p.pdfAttachmentUrl && (p.pdfAttachmentUrl.includes('supabase.co') || p.pdfAttachmentUrl.includes('vercel-storage'))) {
            const newPdf = await uploadAndGetUrl(p.pdfAttachmentUrl, 'pdf');
            await prisma.portfolio.update({
                where: { id: p.id },
                data: { pdfAttachmentUrl: newPdf }
            });
            console.log(`Updated Portfolio: ${p.projectName}`);
        }
    }

    // 3. Life
    const life = await prisma.life.findMany();
    for (const l of life) {
        if (l.imageUrl && (l.imageUrl.includes('supabase.co') || l.imageUrl.includes('vercel-storage'))) {
            const newImg = await uploadAndGetUrl(l.imageUrl, 'image');
            await prisma.life.update({
                where: { id: l.id },
                data: { imageUrl: newImg }
            });
            console.log(`Updated Life: ${l.title}`);
        }
    }

    console.log("Done repairing blobs.");
}

main().catch(console.error).finally(() => prisma.$disconnect());
