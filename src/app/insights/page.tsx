import { Archive, type ArchiveFilters } from '@/components/editorial/Archive'
import { getCachedHome, getCachedArticleIndex, getCachedTaxonomy } from '@/lib/dataCache'
import { homeDefaults, insightSectorIntroKeys } from '@/lib/home-content'
import { insightSectors, sectorLabel } from '@/lib/editorial-taxonomy'

export const metadata = { title: 'Insights' }

export default async function InsightsPage({ searchParams }: { searchParams: Promise<ArchiveFilters> }) {
  const [filters, articles, taxonomy, copy] = await Promise.all([
    searchParams, getCachedArticleIndex().catch(() => []), getCachedTaxonomy().catch(() => []),
    getCachedHome().catch(() => homeDefaults),
  ])
  const sectors = insightSectors(taxonomy)
  const sectorIntros = Object.fromEntries(Object.entries(insightSectorIntroKeys).map(([sector, key]) => [sector, copy[key]]))
  const categories = articles.map(({ category }) => category)
  const stories = articles.map((article) => ({
    id: article.id,
    title: article.title,
    summary: article.executiveSummary,
    category: sectorLabel(article.category),
    image: article.coverImageUrl,
    date: article.publishedDate,
    categories: article.categories.map(({ category }) => category.name),
    sections: article.sections.map(({ section }) => section.name),
    sample: article.tags.some(({ tag }) => tag.name === 'Editorial sample'),
    tags: article.tags.map(({ tag }) => tag.name),
  }))
  if (!(filters.category || filters.section || filters.q) && copy.featuredArticle) {
    stories.sort((a, b) => Number(b.id === copy.featuredArticle) - Number(a.id === copy.featuredArticle))
  }
  return <Archive title={copy.insightsPageTitle} intro={copy.insightsPageIntro} stories={stories} categories={categories}
    sectors={sectors} sectorIntros={sectorIntros} filters={filters} base="/insights" />
}
