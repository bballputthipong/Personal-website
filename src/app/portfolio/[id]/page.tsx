import type { Metadata } from 'next'
import Link from 'next/link'
import prisma from '@/lib/prisma'
import { isAdmin } from '@/lib/admin-session'
import { EditorialImage } from '@/components/editorial/Editorial'
import { notFound } from 'next/navigation'
import ArticleTimeline from '@/components/article/ArticleTimeline'
import EditorialMasthead from '@/components/editorial/EditorialMasthead'
import ProjectVisual from '@/components/editorial/ProjectVisual'
import { getCachedPortfolioProjects } from '@/lib/dataCache'
import { goldProjectId, projectArtwork, projectCategoryLabel, projectWorkflow } from '@/lib/project-presentation'
import { editorialLanguage } from '@/lib/editorial-language'

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ preview?: string }> }
export const revalidate = 60
const describe = (text: string) => text.trim().split(/\n+/).find(Boolean) || ''
const fields = [
  { key: 'problemStatement', id: 'research-question', title: 'Research question', heading: 'The challenge' },
  { key: 'methodology', id: 'methodology', title: 'Methodology', heading: 'The approach' },
  { key: 'keyResults', id: 'key-results', title: 'Key results', heading: 'The findings' },
] as const

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { id } = await params
  if ((await searchParams).preview === '1') return { title: 'Project preview', robots: { index: false, follow: false } }
  const project = (await getCachedPortfolioProjects()).find((item) => item.id === id)
  return project ? { title: project.projectName, description: (project.summary || describe(project.problemStatement)).slice(0, 220) } : { title: 'Project' }
}

export default async function ProjectPage({ params, searchParams }: Props) {
  const { id } = await params
  const projects = await getCachedPortfolioProjects()
  const preview = (await searchParams).preview === '1' && await isAdmin()
  const project = preview ? await prisma.portfolio.findUnique({ where: { id } }) : projects.find((item) => item.id === id)
  if (!project) notFound()
  const sections = fields.filter(({ key }) => project[key]?.trim())
  const chapters: { id: string; title: string; level: number }[] = sections.map(({ id, title }) => ({ id, title, level: 2 }))
  const report = project.pdfAttachmentUrl
  if (report) chapters.push({ id: 'full-report', title: 'Full report', level: 2 })
  const related = projects.filter((item) => item.id !== id).sort((a,b) => Number(b.category === project.category) - Number(a.category === project.category)).slice(0, 2)
  const gold = id === goldProjectId
  const cover = project.coverImageUrl || projectArtwork(id)
  const workflow = projectWorkflow(id, project.methodologyWorkflow)
  const takeaways = project.takeaways?.split(/\n+/).map((item) => item.trim()).filter(Boolean) ?? []
  const reportLabel = project.reportLabel || 'Open report (PDF)'

  return <>
    <article className="project-case" aria-labelledby="case-title">
      <EditorialMasthead className="project-case-hero" cover={cover} coverAlt={project.coverAlt || ''}
        visual={gold && !cover ? <ProjectVisual id={id} category={project.category} /> : undefined}>
        <div>
          <Link className="front-action" href="/portfolio">Projects & Research</Link>
          <p className="kicker">{projectCategoryLabel(id, project.category)}{preview && !project.published ? ' · Draft preview' : ''}</p>
          <h1 id="case-title" lang={editorialLanguage(project.projectName)}>{project.projectName}</h1>
          <p className="project-case-deck">{project.summary || describe(project.problemStatement)}</p>
          <div className="project-case-meta"><Link href="/about">Putthipong Sakunyangyuncharoen</Link>{report && <a className="button project-report-button" href={report} target="_blank" rel="noreferrer">{reportLabel}</a>}</div>
        </div>
      </EditorialMasthead>
      {chapters.length > 0 && <ArticleTimeline chapters={chapters} label="In this project" ariaLabel="Project timeline" />}
      <div className="shell editorial-reading project-case-reading">
        <div className="reading-main">
          {sections.map(({ key, id: sectionId, title, heading }) => <section key={key} id={sectionId} className="project-case-section">
            <p className="kicker">{title}</p><h2>{heading}</h2>
            {project[key].trim().split(/\n+/).filter(Boolean).map((paragraph, index) => <p key={index} lang={editorialLanguage(paragraph)}>{paragraph}</p>)}
            {key === 'methodology' && project.methodologyImage && <div className="project-exhibit"><EditorialImage src={project.methodologyImage} alt={project.methodologyAlt || ''} sizes="(max-width: 860px) 95vw, 780px" /></div>}
            {key === 'keyResults' && takeaways.length > 0 && <div className="project-method"><h3>Key takeaways</h3><ul>{takeaways.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}
            {workflow && key === 'methodology' && !project.methodologyImage && <figure className="project-method">
              <figcaption>{workflow.title}</figcaption><div>{workflow.input}</div>
              <ul>{workflow.steps.map((step, index) => <li key={index}>{step}</li>)}</ul><div>{workflow.output}</div>
            </figure>}
          </section>)}
        </div>
        <aside className="reading-context reading-note" aria-label="Project information">
          <h2>Project details</h2>
          <dl>
            <div><dt>Category</dt><dd>{project.category}</dd></div>
            {project.role && <div><dt>Role</dt><dd>{project.role}</dd></div>}
            {project.period && <div><dt>Period</dt><dd>{project.period}</dd></div>}
          </dl>
          {project.coverCaption && <p className="reading-cover-caption">{project.coverCaption}</p>}
        </aside>
        <aside className="reading-resources reading-note reading-more" aria-label="Project resources">
          {report ? <>
            <h2>Research report</h2>
            <a className="text-link" href={report} target="_blank" rel="noreferrer">{reportLabel}</a>
          </> : <>
            <h2>More research</h2>
            {related[0] ? <Link className="text-link" href={`/portfolio/${related[0].id}`}>{related[0].projectName}</Link> : <Link className="text-link" href="/portfolio">Browse projects</Link>}
          </>}
        </aside>
      </div>
      {report && <section id="full-report" className="project-report"><div className="shell project-section">
        <p className="kicker">Full research report</p><h2 className="landing-title">Explore the complete research</h2>
        <a className="button button-dark" href={report} target="_blank" rel="noreferrer">{reportLabel}</a>
      </div></section>}
    </article>
    {related.length > 0 && <section className="shell project-section"><div className="section-heading"><h2>Related projects</h2><Link href="/portfolio" className="text-link">View all</Link></div>
      <div className="project-supporting">{related.map((item) => <Link key={item.id} className="project-tile" href={`/portfolio/${item.id}`}><ProjectVisual id={item.id} category={item.category} coverImageUrl={item.coverImageUrl} /><p className="kicker">{projectCategoryLabel(item.id, item.category)}</p><h3>{item.projectName}</h3><span className="text-link">Explore project</span></Link>)}</div>
    </section>}
  </>
}
