import { notFound } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'
import { ArrowLeft, Download } from 'lucide-react'
import ArticleContent from '@/components/article/ArticleContent'
import ArticleDownloadCard from '@/components/article/ArticleDownloadCard'
import { getCachedArticleById, getCachedArticles } from '@/lib/dataCache'

export async function generateStaticParams() {
    return []
}

export default async function ArticlePage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params
    const article = await getCachedArticleById(resolvedParams.id)

    if (!article) {
        notFound()
    }

    const allArticles = await getCachedArticles()
    const currentCategories = article.categories?.map(c => c.category.name) || []
    
    let relatedArticles = allArticles.filter(a => {
        if (a.id === article.id) return false
        const aCategories = a.categories?.map(c => c.category.name) || []
        return a.category === article.category || currentCategories.some(c => aCategories.includes(c))
    })

    if (relatedArticles.length < 3) {
        const usedIds = new Set([article.id, ...relatedArticles.map(a => a.id)])
        const moreArticles = allArticles.filter(a => !usedIds.has(a.id))
        relatedArticles = [...relatedArticles, ...moreArticles]
    }
    
    relatedArticles = relatedArticles.slice(0, 3)

    // Improved read time calculation: strip HTML tags and count words (approx 200 words per minute)
    const strippedContent = article.content?.replace(/<[^>]*>?/gm, '') || ''
    const wordCount = strippedContent.trim().split(/\s+/).length
    const readTime = Math.max(1, Math.ceil(wordCount / 225)) // 225 wpm is standard reading speed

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
                    line-height: 1.6;
                    -webkit-font-smoothing: antialiased;
                }
                .economist-theme-article p {
                    font-size: 18px; margin-bottom: 20px;
                    color: #1e293b; font-weight: 400; font-family: Arial, sans-serif;
                }
                .economist-theme-article h1, .economist-theme-article h2, .economist-theme-article h3, .economist-theme-article h4 {
                    font-family: Georgia, serif;
                    letter-spacing: -0.02em; color: #051c2c;
                }
                /* H sizes — all bigger than body (18px) for clear hierarchy */
                .economist-theme-article .article-content h1 {
                    font-size: 30px; font-weight: 900;
                    margin: 36px 0 6px;
                    padding-bottom: 12px;
                    border-bottom: 4px solid #051c2c;
                    font-style: normal;
                    font-family: Georgia, serif;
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
                    font-family: Georgia, serif;
                    color: #051c2c;
                }
                .economist-theme-article .article-content h3 {
                    font-size: 20px; font-weight: 700;
                    font-style: italic;
                    color: #007bff;
                    margin: 20px 0 8px;
                    padding: 0;
                    border: none;
                    font-family: Georgia, serif;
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
                    font-family: Arial, sans-serif;
                }
                /* Italic = elegant serif italic */
                .economist-theme-article .article-content em {
                    font-style: italic;
                    font-family: Georgia, serif;
                }
                .economist-theme-article .drop-cap > p:first-of-type::first-letter {
                    font-size: 80px; font-weight: 900; font-family: Georgia, serif;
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
                    font-family: Georgia, serif;
                    line-height: 1.55; font-weight: 700;
                    color: #051c2c; margin: 0 0 16px 0;
                }
                .economist-theme-article .article-content blockquote p:last-child {
                    font-size: 13px; font-style: normal; font-weight: 400;
                    letter-spacing: 0.12em; text-transform: uppercase;
                    color: #475569; margin-bottom: 0;
                    font-family: Arial, sans-serif;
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
                    font-size: 18px; color: #1e293b; font-weight: 400; font-family: Arial, sans-serif;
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

            <div className="economist-theme-article min-h-screen pb-20 bg-white text-[#111111]">

                {/* McKinsey-style Hero: full-width image */}
                {article.coverImageUrl ? (
                    <div className="w-full overflow-hidden" style={{marginTop: '0'}}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={article.coverImageUrl}
                            alt={article.title}
                            className="w-full object-cover"
                            style={{ maxHeight: '520px', objectPosition: 'center' }}
                        />
                    </div>
                ) : (
                    <div style={{ height: '64px' }} />
                )}

                <div className="max-w-4xl mx-auto px-4 sm:px-6">
                    <div className="pt-6 pb-2">
                        <Link href="/insights" className="inline-flex items-center text-xs font-sans font-semibold tracking-widest text-slate-500 hover:text-[#00508F] transition-colors uppercase">
                            <ArrowLeft size={14} className="mr-2" /> Back to Articles
                        </Link>
                    </div>

                    <header className="mt-6 mb-10">
                        <div className="mb-3 font-sans text-[11px] font-semibold tracking-widest uppercase text-[#00508F]">
                            {article.category} · Q{Math.ceil((new Date(article.publishedDate).getMonth() + 1) / 3)} {new Date(article.publishedDate).getFullYear()}
                        </div>

                        <h1 className="mb-5 font-serif font-black text-5xl sm:text-6xl leading-[1.1] tracking-tight text-[#0a1526] border-none">
                            {article.title}
                        </h1>

                        <p className="border-l-[4px] border-[#0a1526] pl-6 mb-6 text-slate-700 leading-relaxed text-xl font-medium italic font-serif">
                            {article.executiveSummary}
                        </p>

                        <div className="flex items-center gap-4 py-2 border-y border-slate-200 mb-2 font-sans text-xs text-slate-500">
                            <span>{format(new Date(article.publishedDate), 'MMM do yyyy')}</span>
                            <span className="text-slate-300">·</span>
                            <span>Bangkok</span>
                            <span className="text-slate-300">·</span>
                            <span>~{readTime} min read</span>
                        </div>
                    </header>

                    <div className="relative">
                        <ArticleDownloadCard 
                            pdfUrl={article.pdfUrl || ''} 
                            title={article.title} 
                            coverImageUrl={article.pdfCoverImageUrl || article.coverImageUrl || undefined} 
                            pdfTitle={article.pdfTitle || undefined}
                            pdfLinkText={article.pdfLinkText || undefined}
                            pdfLabel={article.pdfLabel || undefined}
                        />
                        <ArticleContent
                            rawHtml={article.content || ''}
                            className="article-content drop-cap"
                        />
                        <div className="clear-both"></div>
                    </div>
                </div>
            </div>

            {relatedArticles.length > 0 && (
                <section className="bg-[#f4f4f4] py-16 w-full">
                    <div className="max-w-[1280px] mx-auto px-6 md:px-12">
                        <div className="text-center text-lg md:text-xl font-sans font-semibold tracking-widest uppercase text-[#111111] mb-12">
                            Related Articles
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {relatedArticles.map((relArticle) => (
                                <Link href={`/insights/${relArticle.id}`} key={relArticle.id} className="group flex flex-col cursor-pointer">
                                    {relArticle.coverImageUrl && (
                                        <div className="w-full aspect-[16/9] bg-slate-200 overflow-hidden mb-4">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={relArticle.coverImageUrl}
                                                alt={relArticle.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        </div>
                                    )}
                                    <div className="flex flex-col flex-grow">
                                        <span className="text-[15px] text-[#111111] mb-2 font-sans font-medium">
                                            {relArticle.category}
                                        </span>
                                        <div className="text-2xl font-bold text-[#111111] group-hover:text-[#00508F] transition-colors leading-tight font-sans">
                                            {relArticle.title}
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </div>
    )
}

