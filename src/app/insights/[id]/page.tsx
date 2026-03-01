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
        <div className="economist-theme min-h-screen pb-20 pt-8" style={{ background: '#F8F4EC', color: '#1A1A1A' }}>
            <style dangerouslySetInnerHTML={{
                __html: `
                .economist-theme {
                    --red: #E3120B;
                    --cream: #F8F4EC;
                    --ink: #1A1A1A;
                    --mid: #555;
                    --light: #888;
                    --rule: #C8C0B0;
                    font-family: var(--font-source-serif), Georgia, serif;
                    font-weight: 300;
                    line-height: 1.75;
                    -webkit-font-smoothing: antialiased;
                }
                .economist-theme p {
                    font-size: 18px; margin-bottom: 24px;
                    color: var(--ink); font-weight: 300;
                }
                .economist-theme h1, .economist-theme h2, .economist-theme h3 {
                    font-family: var(--font-playfair), serif;
                    font-weight: 700; color: var(--ink);
                }
                .economist-theme h2 {
                    font-size: 22px; margin: 48px 0 16px;
                    padding-top: 24px; border-top: 2px solid var(--ink);
                }
                .economist-theme .drop-cap > p:first-of-type::first-letter {
                    font-family: var(--font-playfair), serif;
                    font-size: 80px; font-weight: 900;
                    float: left; line-height: 0.75;
                    margin: 6px 10px -2px 0;
                    color: var(--ink);
                }
                .economist-theme .article-content img {
                    max-width: 100%; height: auto; border: 1px solid var(--rule); margin: 32px 0;
                }
                .economist-theme .article-content blockquote {
                    border-top: 3px solid var(--red);
                    border-bottom: 1px solid var(--rule);
                    margin: 40px 0; padding: 24px 0;
                    border-left: none;
                }
                .economist-theme .article-content blockquote p {
                    font-family: var(--font-playfair), serif;
                    font-size: 24px; font-style: italic;
                    line-height: 1.4; font-weight: 700;
                    color: var(--ink); margin: 0;
                }
                .economist-theme .article-content a {
                    color: var(--red);
                    text-decoration: underline;
                    text-decoration-color: rgba(227, 18, 11, 0.3);
                    text-decoration-thickness: 2px;
                    text-underline-offset: 4px;
                }
                .economist-theme .article-content ul, .economist-theme .article-content ol {
                    margin-bottom: 24px; padding-left: 24px;
                    font-size: 18px; color: var(--ink); font-weight: 300;
                }
                .economist-theme .article-content li {
                    margin-bottom: 8px;
                }
            `}} />

            <div className="max-w-[720px] mx-auto px-6">
                <Link href="/insights" className="inline-flex items-center text-xs font-semibold tracking-widest text-[#555] hover:text-[#E3120B] transition-colors mb-12 uppercase" style={{ fontFamily: 'var(--font-dm-sans), sans-serif' }}>
                    <ArrowLeft size={14} className="mr-2" /> Back to Insights
                </Link>

                <header className="mb-10">
                    <div className="mb-4" style={{ fontFamily: 'var(--font-dm-sans), sans-serif', fontSize: '11px', fontWeight: 600, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--red)' }}>
                        {article.category} · Q{Math.ceil((new Date(article.publishedDate).getMonth() + 1) / 3)} {new Date(article.publishedDate).getFullYear()}
                    </div>

                    <h1 className="mb-4 leading-[1.08] tracking-[-1px]" style={{ fontFamily: 'var(--font-playfair), serif', fontWeight: 900, fontSize: 'clamp(36px, 5vw, 56px)' }}>
                        {article.title}
                    </h1>

                    <p className="border-l-[3px] border-[#E3120B] pl-4 mb-7 text-[#555] leading-relaxed" style={{ fontSize: '20px', fontWeight: 300, fontStyle: 'italic' }}>
                        {article.executiveSummary}
                    </p>

                    <div className="flex items-center gap-4 py-2 border-y border-[#C8C0B0] mb-10" style={{ fontFamily: 'var(--font-dm-sans), sans-serif', fontSize: '12px', color: '#888' }}>
                        <span>{format(new Date(article.publishedDate), 'MMM do yyyy')}</span>
                        <span className="text-[#C8C0B0]">·</span>
                        <span>Bangkok</span>
                        <span className="text-[#C8C0B0]">·</span>
                        <span>~{readTime} min read</span>
                    </div>
                </header>

                {article.coverImageUrl && (
                    <div className="mb-10">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={article.coverImageUrl}
                            alt={article.title}
                            className="w-full h-auto border border-[#C8C0B0]"
                        />
                    </div>
                )}

                <div
                    className="article-content drop-cap"
                    dangerouslySetInnerHTML={{ __html: article.content }}
                />

                {article.pdfUrl && (
                    <div className="mt-16 pt-8 border-t border-[#C8C0B0]">
                        <div style={{ fontFamily: 'var(--font-dm-sans), sans-serif', fontSize: '11px', color: '#888', fontStyle: 'italic', marginBottom: '8px' }}>
                            Attached Document
                        </div>
                        <a
                            href={article.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center font-semibold text-[#1A1A1A] hover:text-[#E3120B] transition-colors"
                            style={{ fontFamily: 'var(--font-dm-sans), sans-serif', fontSize: '14px' }}
                        >
                            <Download size={16} className="mr-2" />
                            Download Original PDF
                        </a>
                    </div>
                )}
            </div>
        </div>
    )
}
