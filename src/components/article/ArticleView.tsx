import Link from 'next/link'
import { htmlToDOM } from 'html-react-parser'
import { structureArticle } from '@/lib/article-outline'
import { editorialLanguage, readingMinutes } from '@/lib/editorial-language'
import { sectorLabel } from '@/lib/editorial-taxonomy'
import EditorialMasthead from '@/components/editorial/EditorialMasthead'
import ArticleContent from '@/components/article/ArticleContent'
import ArticleTimeline from '@/components/article/ArticleTimeline'
import ArticleDownloadCard from '@/components/article/ArticleDownloadCard'

export type ArticleViewData = {
  title: string
  category: string
  executiveSummary: string
  content: string
  publishedDate: Date | string
  coverImageUrl?: string | null
  pdfUrl?: string | null
  pdfTitle?: string | null
  pdfCoverImageUrl?: string | null
  pdfLinkText?: string | null
  pdfLabel?: string | null
  pdfCoverLayout?: string | null
}

export default function ArticleView({ article, sample = false }: { article: ArticleViewData; sample?: boolean }) {
  const content = article.content || ''
  const outline = structureArticle(htmlToDOM(content)).filter(({ level }) => level === 2)
  const published = new Date(article.publishedDate)
  const dateLabel = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' }).format(published)
  const duration = readingMinutes(content)
  const category = sectorLabel(article.category)
  const categoryHref = `/insights?category=${encodeURIComponent(article.category)}`

  return (
    <article className={`insight-page${outline.length ? ' with-chapters' : ''}`} aria-labelledby="insight-title">
      <EditorialMasthead className="insight-masthead" cover={article.coverImageUrl}>
        <div className="insight-header-copy">
          <nav aria-label="Breadcrumb" className="insight-breadcrumb"><Link href="/insights">Insights</Link><span aria-hidden="true">/</span><Link href={categoryHref}>{category}</Link></nav>
          <h1 id="insight-title" lang={editorialLanguage(article.title)}>{article.title}</h1>
          {article.executiveSummary && <p className="insight-deck" lang={editorialLanguage(article.executiveSummary)}>{article.executiveSummary}</p>}
          <div className="insight-byline">
            <span>{sample ? 'Sample article · Illustrative case' : 'By Putthipong Sakunyangyuncharoen'}</span>
            <time dateTime={published.toISOString()}>{dateLabel}</time>
            <span>{duration} min read</span>
          </div>
        </div>
      </EditorialMasthead>

      {outline.length > 0 && <ArticleTimeline chapters={outline} />}
      <div className="shell editorial-reading insight-reading">
        <div className="reading-resources">
          {article.pdfUrl ? <ArticleDownloadCard
            pdfUrl={article.pdfUrl}
            title={article.title}
            coverImageUrl={article.pdfCoverImageUrl || undefined}
            pdfTitle={article.pdfTitle || undefined}
            pdfLinkText={article.pdfLinkText || undefined}
            pdfLabel={article.pdfLabel || undefined}
            coverLayout={article.pdfCoverLayout}
          /> : <div className="reading-note reading-more"><h2>Explore this topic</h2><Link href={categoryHref} className="text-link">More in {category}</Link></div>}
        </div>
        <div className="reading-main insight-body">
          <ArticleContent rawHtml={content} className="insight-prose" structured />
        </div>
        <aside className="reading-context reading-note" aria-label="Article information">
          <h2>{sample ? 'Article information' : 'About the author'}</h2>
          {sample ? <p>Editorial sample</p> : <Link href="/about" className="reading-author">Putthipong Sakunyangyuncharoen</Link>}
          <dl>
            <div><dt>Published</dt><dd><time dateTime={published.toISOString()}>{dateLabel}</time></dd></div>
            <div><dt>Reading time</dt><dd>{duration} min</dd></div>
          </dl>
        </aside>
      </div>
    </article>
  )
}
