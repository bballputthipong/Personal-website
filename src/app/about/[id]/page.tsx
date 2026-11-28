import { notFound } from 'next/navigation'
import Link from 'next/link'
import ArticleContent from '@/components/article/ArticleContent'
import { getCachedAboutDetail } from '@/lib/dataCache'

export const revalidate = 300;

export default async function AboutDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params
    const { id } = resolvedParams

    const result = await getCachedAboutDetail(id)

    if (!result || !result.entry || !result.entry.content) {
        notFound()
    }

    const { entry, type } = result
    const strippedContent = entry.content?.replace(/<[^>]*>?/gm, ' ') || ''
    const wordCount = strippedContent.trim().split(/\s+/).length
    const readTime = Math.max(1, Math.ceil(wordCount / 225))

    return (
        <div className="economist-theme pb-16" style={{ background: '#ffffff', color: '#111111' }}>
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
                    margin: 36px 0 6px;
                    padding-bottom: 12px;
                    border-bottom: 4px solid #051c2c;
                    font-family: var(--font-playfair), var(--font-source-serif), Georgia, serif;
                    letter-spacing: -0.02em; color: #051c2c;
                }
                .economist-theme-article .article-content h2 {
                    font-size: 22px; font-weight: 700;
                    margin: 28px 0 10px;
                    padding: 10px 16px;
                    border-left: 4px solid #007bff;
                    background: #f0f6ff;
                    font-family: var(--font-playfair), var(--font-source-serif), Georgia, serif;
                    color: #051c2c;
                }
                .economist-theme-article .article-content h3 {
                    font-size: 20px; font-weight: 700;
                    font-style: italic;
                    color: #007bff;
                    margin: 20px 0 8px;
                    font-family: var(--font-playfair), var(--font-source-serif), Georgia, serif;
                }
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
                .economist-theme-article .article-content blockquote {
                    border-top: 2px solid #051c2c;
                    border-bottom: 2px solid #051c2c;
                    border-left: none;
                    margin: 28px 0;
                    padding: 24px 28px;
                    text-align: center;
                }
                .economist-theme-article .article-content blockquote p {
                    font-size: 24px; font-style: italic;
                    font-family: var(--font-playfair), var(--font-source-serif), Georgia, serif;
                    line-height: 1.55; font-weight: 700;
                    color: #051c2c; margin: 0 0 16px 0;
                }
                .economist-theme-article .article-content strong {
                    font-weight: 800; color: inherit;
                }
                .economist-theme-article .article-content a {
                    color: var(--accent);
                    text-decoration: underline;
                    text-weight: 700;
                }
                .economist-theme-article .article-content ul, .economist-theme-article .article-content ol {
                    margin-bottom: 24px; padding-left: 24px;
                    font-size: 18px; color: #1e293b; font-weight: 400; font-family: var(--font-dm-sans), var(--font-ibm-thai), sans-serif;
                }
                .economist-theme-article .article-content li {
                    margin-bottom: 12px;
                }
            `}} />

            <div className="economist-theme-article pb-16 bg-white text-[#111111]">
                <div className="reading-width">
                    <Link href="/about" className="text-link">
                        Back to About
                    </Link>

                    <header className="reading-header">
                        <div className="kicker">
                            {type === 'career' ? `${entry.company} · ${entry.year}` : `Achievement ${entry.year ? `· ${entry.year}` : ''}`}
                        </div>

                        <h1>
                            {entry.title}
                        </h1>

                        <div className="reading-summary"
                            dangerouslySetInnerHTML={{ __html: entry.description }} />

                        <div className="reading-meta">
                            <span>{entry.year}</span>
                            {type === 'career' && (
                                <>
                                    <span className="text-slate-300">·</span>
                                    <span>{entry.company}</span>
                                </>
                            )}
                            <span className="text-slate-300">·</span>
                            <span>~{readTime} min read</span>
                        </div>
                    </header>

                    <ArticleContent
                        rawHtml={entry.content || ''}
                        className="article-content"
                    />
                </div>
            </div>
        </div>
    )
}
