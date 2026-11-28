import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { StoryCard } from '@/components/editorial/Editorial'
import ArticleView from '@/components/article/ArticleView'
import { sectorLabel } from '@/lib/editorial-taxonomy'
import { getCachedArticleById, getCachedArticleIndex } from '@/lib/dataCache'

type ArticleProps = { params: Promise<{ id: string }> }
export const revalidate = 60

export async function generateMetadata({ params }: ArticleProps): Promise<Metadata> {
  const article = await getCachedArticleById((await params).id)
  return article ? { title: article.title, description: article.executiveSummary } : { title: 'Insight' }
}

export default async function ArticlePage({ params }: ArticleProps) {
  const { id } = await params
  const [article, allArticles] = await Promise.all([
    getCachedArticleById(id), getCachedArticleIndex().catch(() => []),
  ])
  if (!article) notFound()

  const categories = new Set([article.category, ...article.categories.map(({ category }) => category.name)])
  const score = (story: typeof allArticles[number]) =>
    Number(categories.has(story.category) || story.categories.some(({ category }) => categories.has(category.name)))
  const related = allArticles.filter((story) => story.id !== id).sort((a, b) => score(b) - score(a)).slice(0, 3)
  return (
    <>
      <ArticleView article={article} sample={article.tags.some(({ tag }) => tag.name === 'Editorial sample')} />
      {related.length > 0 && (
        <section className="related-band" aria-labelledby="related-insights">
          <div className="shell">
            <div className="section-heading"><h2 id="related-insights">Related insights</h2></div>
            <div className="archive-grid">
              {related.map((story) => <StoryCard key={story.id} href={`/insights/${story.id}`} title={story.title} summary={story.executiveSummary} image={story.coverImageUrl} category={sectorLabel(story.category)} />)}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
