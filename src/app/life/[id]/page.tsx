import { notFound } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'
import { ArrowLeft, Download } from 'lucide-react'
import ArticleContent from '@/components/article/ArticleContent'
import { getCachedLifeById } from '@/lib/dataCache'

export async function generateStaticParams() {
    return []
}

export default async function LifeEntryPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params
    const entry = await getCachedLifeById(resolvedParams.id)

    if (!entry) {
        notFound()
    }

    const strippedContent = entry.content?.replace(/<[^>]*>?/gm, ' ') || ''
    const wordCount = strippedContent.trim().split(/\s+/).length
    const readTime = Math.max(1, Math.ceil(wordCount / 225))

    const primaryCategory = entry.categories?.[0]?.category?.name || entry.postType || 'LIFE'
    const tags = entry.tags?.map(t => t.tag.name) || []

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
                /* H sizes — all bigger than body (18px) for clear hierarchy */
                .economist-theme-article .article-content h1 {
                    font-size: 30px; font-weight: 900;
                    margin: 36px 0 6px;
                    padding-bottom: 12px;
                    border-bottom: 4px solid #051c2c;
                    font-style: normal;
                    font-family: var(--font-playfair), var(--font-source-serif), Georgia, serif;
                    letter-spacing: -0.02em; color: #051c2c;
                }
                .economist-theme-article .article-content h2 {
                    font-size: 22px; font-weight: 700;
                    font-style: normal;
                    margin: 28px 0 10px;
                    padding: 10px 16px;
                    border-left: 4px solid #007bff;
                    background: #f0f6ff;
                    border-bottom: none;
                    border-top: none;
                    font-family: var(--font-playfair), var(--font-source-serif), Georgia, serif;
                    color: #051c2c;
                }
                .economist-theme-article .article-content h3 {
                    font-size: 20px; font-weight: 700;
                    font-style: italic;
                    color: #007bff;
                    margin: 20px 0 8px;
                    padding: 0;
                    border: none;
                    font-family: var(--font-playfair), var(--font-source-serif), Georgia, serif;
                }
                .economist-theme-article .article-content h4 {
                    font-size: 16px; font-weight: 600;
                    font-style: normal;
                    color: #475569;
                    margin: 16px 0 6px;
                    padding: 0;
                    border: none;
                    text-transform: uppercase;
                    letter-spacing: 0.08em;
                    font-family: var(--font-dm-sans), sans-serif;
                }
                /* Italic = elegant serif italic */
                .economist-theme-article .article-content em {
                    font-style: italic;
                    font-family: var(--font-playfair), var(--font-source-serif), Georgia, serif;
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
                /* Blockquote: centered pull-quote style (Economist/FT style) */
                .economist-theme-article .article-content blockquote {
                    border-top: 2px solid #051c2c;
                    border-bottom: 2px solid #051c2c;
                    border-left: none;
                    border-right: none;
                    margin: 28px 0;
                    padding: 24px 28px;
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
                /* Bold stays dark navy; color swatches apply via inline span */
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
                /* HTML Box iframes: wrapper div handles spacing, iframe itself needs no margin */
                .economist-theme-article .article-content iframe {
                    display: block !important;
                    border: none !important;
                }
            `}} />

            <div className="economist-theme-article min-h-screen pb-20 pt-8 bg-white text-[#111111]">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 mt-16">
                    <Link href="/life" className="inline-flex items-center text-xs font-sans font-semibold tracking-widest text-slate-500 hover:text-[#00508F] transition-colors mb-12 uppercase">
                        <ArrowLeft size={14} className="mr-2" /> Back to Life
                    </Link>

                    <header className="mb-10">
                        <div className="mb-4 font-sans text-[11px] font-semibold tracking-widest text-[#00508F] flex items-center gap-2 flex-wrap">
                            <span className="uppercase">{primaryCategory}</span>
                            {entry.rating ? <span className="text-slate-400">· Rating: {entry.rating}/5</span> : null}
                        </div>

                        <h1 className="mb-4 font-serif font-black text-5xl sm:text-6xl leading-[1.1] tracking-tight text-[#0a1526] border-none">
                            {entry.title}
                        </h1>

                        {entry.executiveSummary && (
                            <p className="border-l-[4px] border-[#0a1526] pl-6 mb-7 text-slate-700 leading-relaxed text-xl font-medium italic font-serif">
                                {entry.executiveSummary}
                            </p>
                        )}

                        <div className="flex items-center gap-4 py-2 border-y border-slate-200 mb-10 font-sans text-xs text-slate-500">
                            <span>{format(new Date(entry.createdAt), 'MMM do yyyy')}</span>
                            <span className="text-slate-300">·</span>
                            <span>Bangkok</span>
                            <span className="text-slate-300">·</span>
                            <span>~{readTime} min read</span>
                        </div>
                    </header>

                    {(entry.coverImageUrl || entry.imageUrl) && (
                        <div className="mb-10 rounded-xl overflow-hidden border border-slate-200">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={entry.coverImageUrl || entry.imageUrl || ''}
                                alt={entry.title}
                                className="w-full h-auto object-cover"
                            />
                        </div>
                    )}

                    <ArticleContent
                        rawHtml={entry.content || ''}
                        className="article-content drop-cap"
                    />

                    {tags.length > 0 && (
                        <div className="mt-16 pt-8 border-t border-slate-200">
                            <div className="font-sans text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4">
                                Filed under
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {tags.map(tag => (
                                    <span key={tag} className="px-3 py-1 bg-slate-50 text-slate-600 text-xs font-semibold border border-slate-200 uppercase tracking-wider">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {entry.pdfUrl && (
                        <div className="mt-8 pt-8 border-t border-slate-200">
                            <div className="font-sans text-[11px] text-slate-500 italic mb-2">
                                Attached Document
                            </div>
                            <a
                                href={entry.pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center font-semibold text-[#111111] hover:text-[#00508F] transition-colors font-sans text-sm"
                            >
                                <Download size={16} className="mr-2" />
                                Download PDF
                            </a>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
