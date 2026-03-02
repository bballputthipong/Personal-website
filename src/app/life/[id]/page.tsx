import { PrismaClient } from '@prisma/client'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'
import { ArrowLeft, Download } from 'lucide-react'

const prisma = new PrismaClient()

export async function generateStaticParams() {
    return []
}

export default async function LifeEntryPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params
    const entry = await prisma.life.findUnique({
        where: { id: resolvedParams.id }
    })

    if (!entry) {
        notFound()
    }

    const readTime = Math.ceil((entry.content?.length || 1000) / 1000)

    return (
        <div className="economist-theme min-h-screen pb-20 pt-8" style={{ background: '#ffffff', color: '#111111' }}>
            <style dangerouslySetInnerHTML={{
                __html: `
                .economist-theme-article {
                    --accent: #00508F;
                    --bg-page: #ffffff;
                    --text-main: #111111;
                    --text-muted: #475569;
                    --border-rule: #e2e8f0;
                    font-weight: 300;
                    line-height: 1.8;
                    -webkit-font-smoothing: antialiased;
                }
                .economist-theme-article p {
                    font-size: 18px; margin-bottom: 24px;
                    color: #1e293b; font-weight: 400; font-family: var(--font-dm-sans), var(--font-ibm-thai), sans-serif;
                }
                .economist-theme-article h1, .economist-theme-article h2, .economist-theme-article h3, .economist-theme-article h4 {
                    font-family: var(--font-playfair), var(--font-source-serif), Georgia, serif;
                    letter-spacing: -0.02em; color: #051c2c;
                }
                .economist-theme-article .article-content h1 {
                    font-size: 30px; font-weight: 900;
                    margin: 64px 0 8px;
                    padding-bottom: 16px;
                    border-bottom: 4px solid #051c2c;
                    font-style: normal;
                    font-family: var(--font-playfair), var(--font-source-serif), Georgia, serif;
                    letter-spacing: -0.02em; color: #051c2c;
                }
                .economist-theme-article h2 {
                    font-size: 20px; font-weight: 700;
                    font-style: italic;
                    margin: 48px 0 16px;
                    padding: 10px 16px;
                    border-left: 4px solid #007bff;
                    background: #f0f6ff;
                    border-bottom: none;
                    border-top: none;
                }
                .economist-theme-article h3 {
                    font-size: 17px; font-weight: 700;
                    font-style: italic;
                    color: #007bff;
                    margin: 36px 0 12px;
                    padding: 0;
                    border: none;
                }
                .economist-theme-article h4 {
                    font-size: 15px; font-weight: 600;
                    font-style: italic;
                    color: #475569;
                    margin: 24px 0 8px;
                    padding: 0;
                    border: none;
                    text-transform: uppercase;
                    letter-spacing: 0.05em;
                }
                .economist-theme-article .drop-cap > p:first-of-type::first-letter {
                    font-size: 80px; font-weight: 900; font-family: serif;
                    float: left; line-height: 0.75;
                    margin: 6px 10px -2px 0;
                    color: var(--accent);
                }
                .economist-theme-article .article-content img {
                    max-width: 100%; height: auto; border: 1px solid var(--border-rule); margin: 32px 0; border-radius: 8px;
                }
                .economist-theme-article .article-content blockquote {
                    border-top: 2px solid #051c2c;
                    border-bottom: 2px solid #051c2c;
                    border-left: none;
                    border-right: none;
                    margin: 48px 0;
                    padding: 40px 32px;
                    background: transparent;
                    text-align: center;
                }
                .economist-theme-article .article-content blockquote p {
                    font-size: 24px; font-style: italic;
                    font-family: var(--font-playfair), var(--font-source-serif), Georgia, serif;
                    line-height: 1.55; font-weight: 700;
                    color: #051c2c; margin: 0 0 16px 0;
                }
                .economist-theme-article .article-content blockquote p:last-child {
                    font-size: 13px; font-style: normal; font-weight: 400;
                    letter-spacing: 0.12em; text-transform: uppercase;
                    color: #475569; margin-bottom: 0;
                    font-family: var(--font-dm-sans), var(--font-ibm-thai), sans-serif;
                }
                .economist-theme-article .article-content strong {
                    font-weight: 800; color: inherit;
                }
                .economist-theme-article .article-content a {
                    color: var(--accent);
                    text-decoration: underline;
                    text-decoration-color: rgba(0, 80, 143, 0.4);
                    text-decoration-thickness: 2px;
                    text-underline-offset: 4px;
                    font-weight: 700;
                }
                .economist-theme-article .article-content ul, .economist-theme-article .article-content ol {
                    margin-bottom: 24px; padding-left: 24px;
                    font-size: 18px; color: #1e293b; font-weight: 400; font-family: var(--font-dm-sans), var(--font-ibm-thai), sans-serif;
                }
                .economist-theme-article .article-content li {
                    margin-bottom: 12px;
                }
            `}} />

            <div className="economist-theme-article min-h-screen pb-20 pt-8 bg-white text-[#111111]">
                {/* The rest of the custom <style> rules would have been injected just above this block natively, no need to duplicate them here */}
                {/* ... */}

                <div className="max-w-4xl mx-auto px-4 sm:px-6 mt-16">
                    <Link href="/life" className="inline-flex items-center text-xs font-sans font-semibold tracking-widest text-slate-500 hover:text-[#00508F] transition-colors mb-12 uppercase">
                        <ArrowLeft size={14} className="mr-2" /> Back to Life
                    </Link>

                    <header className="mb-10">
                        <div className="mb-4 font-sans text-[11px] font-semibold tracking-widest uppercase text-[#00508F]">
                            {entry.postType}
                            {entry.rating ? ` · Rating: ${entry.rating}/5` : ''}
                        </div>

                        <h1 className="mb-8 font-serif font-black text-5xl sm:text-6xl leading-[1.1] tracking-tight text-[#0a1526] border-none">
                            {entry.title}
                        </h1>

                        <div className="flex items-center gap-4 py-2 border-y border-slate-200 mb-10 font-sans text-xs text-slate-500">
                            <span>{format(new Date(entry.createdAt), 'MMM do yyyy')}</span>
                            <span className="text-slate-300">·</span>
                            <span>Bangkok</span>
                            <span className="text-slate-300">·</span>
                            <span>~{readTime} min read</span>
                        </div>
                    </header>

                    {entry.imageUrl && (
                        <div className="mb-10 overflow-hidden border border-slate-200">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={entry.imageUrl}
                                alt={entry.title}
                                className="w-full h-auto object-cover"
                            />
                        </div>
                    )}

                    <div
                        className="article-content drop-cap"
                        dangerouslySetInnerHTML={{ __html: entry.content }}
                    />
                </div>
            </div>
        </div>
    )
}
