import { PrismaClient } from '@prisma/client'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'
import { ArrowLeft, Download } from 'lucide-react'

const prisma = new PrismaClient()

export async function generateStaticParams() {
    return []
}

export default async function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params
    const article = await prisma.article.findUnique({
        where: { id: resolvedParams.id }
    })

    if (!article) {
        notFound()
    }

    const readTime = Math.ceil((article.content?.length || 1000) / 1000)

    return (
        <div className="economist-theme min-h-screen pb-20 pt-8" style={{ background: '#ffffff', color: '#111111' }}>
            <style dangerouslySetInnerHTML={{
                __html: `
                .economist-theme-article {
                    --accent: #E3120B;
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
                    color: var(--text-muted); font-weight: 300;
                }
                .economist-theme-article h1, .economist-theme-article h2, .economist-theme-article h3 {
                    font-weight: 700; color: var(--text-main); font-family: serif;
                }
                .economist-theme-article h2 {
                    font-size: 28px; margin: 56px 0 32px;
                    padding: 16px 0; 
                    border-top: 2px solid var(--border-rule);
                    border-bottom: 2px solid var(--border-rule);
                }
                .economist-theme-article h3 {
                    font-size: 22px; margin: 40px 0 24px;
                    padding: 12px 0;
                    border-top: 1px solid var(--border-rule);
                    border-bottom: 1px solid var(--border-rule);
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
                    border-top: 3px solid var(--accent);
                    border-bottom: 1px solid var(--border-rule);
                    margin: 40px 0; padding: 24px 0;
                    border-left: none;
                }
                .economist-theme-article .article-content blockquote p {
                    font-size: 24px; font-style: italic; font-family: serif;
                    line-height: 1.5; font-weight: 400;
                    color: var(--text-main); margin: 0;
                }
                .economist-theme-article .article-content a {
                    color: var(--accent);
                    text-decoration: underline;
                    text-decoration-color: rgba(227, 18, 11, 0.4);
                    text-decoration-thickness: 2px;
                    text-underline-offset: 4px;
                }
                .economist-theme-article .article-content ul, .economist-theme-article .article-content ol {
                    margin-bottom: 24px; padding-left: 24px;
                    font-size: 18px; color: var(--text-muted); font-weight: 300;
                }
                .economist-theme-article .article-content li {
                    margin-bottom: 12px;
                }
            `}} />

            <div className="economist-theme-article min-h-screen pb-20 pt-8 bg-white text-[#111111]">
                {/* The rest of the custom <style> rules would have been injected just above this block natively, no need to duplicate them here */}
                {/* ... */}

                <div className="max-w-4xl mx-auto px-4 sm:px-6 mt-16">
                    <Link href="/insights" className="inline-flex items-center text-xs font-sans font-semibold tracking-widest text-slate-500 hover:text-[#E3120B] transition-colors mb-12 uppercase">
                        <ArrowLeft size={14} className="mr-2" /> Back to Articles
                    </Link>

                    <header className="mb-10">
                        <div className="mb-4 font-sans text-[11px] font-semibold tracking-widest uppercase text-[#E3120B]">
                            {article.category} · Q{Math.ceil((new Date(article.publishedDate).getMonth() + 1) / 3)} {new Date(article.publishedDate).getFullYear()}
                        </div>

                        <h1 className="mb-4 font-serif font-bold text-4xl sm:text-5xl leading-tight tracking-tight text-[#111111]">
                            {article.title}
                        </h1>

                        <p className="border-l-[4px] border-[#E3120B] pl-6 mb-7 text-slate-600 leading-relaxed text-xl font-light italic font-serif">
                            {article.executiveSummary}
                        </p>

                        <div className="flex items-center gap-4 py-2 border-y border-slate-200 mb-10 font-sans text-xs text-slate-500">
                            <span>{format(new Date(article.publishedDate), 'MMM do yyyy')}</span>
                            <span className="text-slate-300">·</span>
                            <span>Bangkok</span>
                            <span className="text-slate-300">·</span>
                            <span>~{readTime} min read</span>
                        </div>
                    </header>

                    {article.coverImageUrl && (
                        <div className="mb-10 rounded-xl overflow-hidden border border-slate-200">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={article.coverImageUrl}
                                alt={article.title}
                                className="w-full h-auto object-cover"
                            />
                        </div>
                    )}

                    <div
                        className="article-content drop-cap"
                        dangerouslySetInnerHTML={{ __html: article.content }}
                    />

                    {article.pdfUrl && (
                        <div className="mt-16 pt-8 border-t border-slate-200">
                            <div className="font-sans text-[11px] text-slate-500 italic mb-2">
                                Attached Document
                            </div>
                            <a
                                href={article.pdfUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center font-semibold text-[#111111] hover:text-[#E3120B] transition-colors font-sans text-sm"
                            >
                                <Download size={16} className="mr-2" />
                                Download Original PDF
                            </a>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
