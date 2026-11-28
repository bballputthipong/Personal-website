import Link from 'next/link'
import { PageHeading } from '@/components/editorial/Editorial'
import ProjectVisual from '@/components/editorial/ProjectVisual'
import { goldProjectId } from '@/lib/project-presentation'
import { getCachedHome, getCachedPortfolioProjects } from '@/lib/dataCache'
import { prioritizeProjects, projectCategoryLabel } from '@/lib/project-presentation'
import { homeDefaults } from '@/lib/home-content'
import LegacyProjectLink from './LegacyProjectLink'

export const metadata = { title: 'Projects & Research' }
export const revalidate = 60
type Filters = { q?: string; category?: string; sort?: string; page?: string }
const pageSize = 4

export default async function PortfolioPage({ searchParams }: { searchParams: Promise<Filters> }) {
  const [projects, copy, filters] = await Promise.all([
    getCachedPortfolioProjects().catch(() => []), getCachedHome().catch(() => homeDefaults), searchParams,
  ])
  const q = typeof filters.q === 'string' ? filters.q.trim().slice(0, 200) : ''
  const category = typeof filters.category === 'string' ? filters.category : ''
  const oldest = filters.sort === 'oldest'
  const categories = [...new Set(projects.map((project) => project.category))].sort()
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean)
  const results = projects.filter((project) => {
    const text = [project.projectName, project.category, project.summary, project.problemStatement, project.methodology, project.keyResults].join(' ').toLowerCase()
    return (!category || project.category === category) && terms.every((term) => text.includes(term))
  }).sort((a,b) => (new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) * (oldest ? -1 : 1) || a.id.localeCompare(b.id))
  const total = Math.max(1, Math.ceil(results.length / pageSize))
  const requested = typeof filters.page === 'string' ? Number.parseInt(filters.page, 10) : 1
  const page = Math.max(1, Math.min(total, requested || 1))
  const visible = results.slice((page - 1) * pageSize, page * pageSize)
  const curated = prioritizeProjects(projects)
  const feature = curated.find(({ featured }) => featured) ?? projects.find(({ id }) => id === goldProjectId) ?? curated[0]
  const supporting = curated.filter(({ id }) => id !== feature?.id && !id.startsWith('preview-')).slice(0, 2)

  function directoryHref(topic: string, index = 1) {
    const params = new URLSearchParams()
    if (q) params.set('q', q)
    if (topic) params.set('category', topic)
    if (oldest) params.set('sort', 'oldest')
    if (index > 1) params.set('page', String(index))
    return `/portfolio${params.size ? `?${params}` : ''}#project-directory`
  }

  return <>
    <LegacyProjectLink ids={projects.map(({ id }) => id)} />
    <PageHeading label="Selected work" title={copy.portfolioPageTitle} summary={copy.portfolioPageIntro} />
    {feature && <section className="shell project-section" aria-labelledby="featured-projects">
      <div className="section-heading"><h2 id="featured-projects">Selected projects</h2></div>
      <Link href={`/portfolio/${feature.id}`} className="project-feature">
        <ProjectVisual id={feature.id} category={feature.category} coverImageUrl={feature.coverImageUrl} />
        <div><p className="kicker">{feature.category}</p><h3>{feature.projectName}</h3><p>{feature.summary || feature.problemStatement}</p><span className="text-link">Explore project</span></div>
      </Link>
      {supporting.length > 0 && <div className="project-supporting">{supporting.map((project) =>
        <Link key={project.id} href={`/portfolio/${project.id}`} className="project-tile">
          <ProjectVisual id={project.id} category={project.category} coverImageUrl={project.coverImageUrl} />
          <p className="kicker">{projectCategoryLabel(project.id, project.category)}</p><h3>{project.projectName}</h3>
          <span className="text-link">View research</span>
        </Link>)}</div>}
    </section>}
    <section id="project-directory" className="project-directory" aria-labelledby="directory-title">
      <div className="shell project-section">
        <div className="section-heading"><h2 id="directory-title">All projects & research</h2></div>
        <nav className="project-categories" aria-label="Project categories">
          <Link href={directoryHref('')} aria-current={!category ? 'page' : undefined}>All</Link>
          {categories.map((topic) => <Link key={topic} href={directoryHref(topic)} aria-current={topic === category ? 'page' : undefined}>{topic}</Link>)}
        </nav>
        <form action="/portfolio#project-directory" className="filter-bar">
          {category && <input type="hidden" name="category" value={category} />}
          <label className="filter-search">Search projects<input type="search" name="q" defaultValue={q} placeholder="Titles, topics or keywords" /></label>
          <label>Sort by<select name="sort" defaultValue={oldest ? 'oldest' : 'latest'}><option value="latest">Latest first</option><option value="oldest">Oldest first</option></select></label>
          <button className="button button-dark">Apply</button>
          {(category || q || oldest) && <Link href="/portfolio#project-directory" className="text-link">Clear filters</Link>}
        </form>
        <p className="archive-count">{results.length} {results.length === 1 ? 'project' : 'projects'}</p>
        {visible.map((project) => <Link key={project.id} className="project-directory-row" href={`/portfolio/${project.id}`}>
          <ProjectVisual id={project.id} category={project.category} coverImageUrl={project.coverImageUrl} />
          <div><p className="kicker">{projectCategoryLabel(project.id, project.category)}</p><h3>{project.projectName}</h3><p className="project-excerpt">{project.summary || project.problemStatement}</p><span className="text-link">Explore project</span></div>
        </Link>)}
        {!visible.length && <p className="empty-note">No projects match these filters.</p>}
        {total > 1 && <nav className="archive-pagination" aria-label="Project pages">
          {page > 1 && <Link className="text-link" href={directoryHref(category, page - 1)}>Previous</Link>}
          <span>Page {page} of {total}</span>
          {page < total && <Link className="text-link" href={directoryHref(category, page + 1)}>Next</Link>}
        </nav>}
      </div>
    </section>
    <section className="project-collaboration"><div className="shell project-section">
      <h2 className="landing-title">Interested in exploring an idea together?</h2><p>Open to conversations about research, business, product and technology.</p><Link className="front-action" href="/contact">Get in touch</Link>
    </div></section>
  </>
}
