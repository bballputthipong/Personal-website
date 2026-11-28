import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { CSSProperties } from 'react'
import { editorialLanguage } from '@/lib/editorial-language'
import { sectorHref, sectorLabel } from '@/lib/editorial-taxonomy'
import { EditorialImage } from '@/components/editorial/Editorial'
import { EditorialEntryLink } from '@/components/editorial/EditorialSpread'
import { getCachedArticleIndex, getCachedArticlePreview, getCachedCareerEntries, getCachedHome, getCachedPortfolioProjects } from '@/lib/dataCache'
import { prioritizeProjects, projectArtwork, projectCategoryLabel } from '@/lib/project-presentation'
import { homeDefaults, homeLifeCards } from '@/lib/home-content'
import CareerJourney from '@/components/editorial/CareerJourney'
import { careerSlides } from '@/lib/career-journey'

export const revalidate = 60

const focus = [
  { title: 'Strategy & business', detail: 'Consulting, market analysis and decisions about how organisations grow.', href: sectorHref('BUSINESS STRATEGY') },
  { title: 'Product & innovation', detail: 'Product development, entrepreneurship and the work of turning ideas into useful tools.', href: '/portfolio' },
  { title: 'Data & technology', detail: 'Research on data, AI and how technology changes the way teams work.', href: sectorHref('TECH & AI') },
]

const linkedIn = 'https://www.linkedin.com/in/putthipong-sakunyangyuncheroen-4464b6223/'
const email = 'mailto:Putthipongsakun.work@gmail.com'

function SectionHeader({ label, title, id, href, link }: { label?: string; title: string; id: string; href?: string; link?: string }) {
  return <div className="landing-section-header">
    <div>{label && <p className="kicker">{label}</p>}<h2 id={id} className="landing-title">{title}</h2></div>
    {href && link && <Link href={href} className="landing-link">{link}</Link>}
  </div>
}

export default async function Home() {
  const [home, articles, projects, work] = await Promise.all([
    getCachedHome().catch(() => homeDefaults),
    getCachedArticleIndex(8).catch(() => []),
    getCachedPortfolioProjects().catch(() => []),
    getCachedCareerEntries().catch(() => []),
  ])
  const featured = home.featuredArticle
    ? articles.find(({ id }) => id === home.featuredArticle) ?? await getCachedArticlePreview(home.featuredArticle).catch(() => null)
    : null
  const [lead, ...secondary] = [featured, ...articles.filter(({ id }) => id !== featured?.id)].filter((article) => article !== null)
  const [projectLead, ...projectList] = prioritizeProjects(projects)
  const journey = careerSlides(work)
  const portraitFocus = {
    '--hero-focus-x': `${Number(home.heroFocalX)}%`,
    '--hero-focus-y': `${Number(home.heroFocalY)}%`,
  } as CSSProperties

  const toEntry = (article: NonNullable<typeof lead>) => ({
    id: article.id,
    title: article.title,
    summary: article.executiveSummary,
    image: article.coverImageUrl,
    category: sectorLabel(article.category),
    date: article.publishedDate,
    sample: article.tags.some(({ tag }) => tag.name === 'Editorial sample'),
  })

  return (
    <>
      <section className="front-hero" aria-labelledby="home-title">
        <div className="front-hero-stage" style={portraitFocus}>
          <div className="front-portrait">
            <EditorialImage src={home.heroImage} alt={home.heroAlt} sizes="(max-width: 680px) 100vw, (max-width: 1000px) 68vw, 61vw" priority />
          </div>
          <div className="shell front-hero-content">
            <div className="front-intro">
              <h1 id="home-title" lang={editorialLanguage(home.heroTitle)}>{home.heroTitle}</h1>
              <p className="front-deck" lang={editorialLanguage(home.heroIntro)}>{home.heroIntro}</p>
              <Link href={home.heroLink} className="front-action">{home.heroButton}<ArrowRight size={16} aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
        <div className="front-home-meta"><div className="shell">
          <span>Based in Bangkok, Thailand</span>
          <nav aria-label="Profile links"><a href={linkedIn}>LinkedIn</a><a href="https://github.com/bballputthipong">GitHub</a><a href={email}>Email</a></nav>
        </div></div>
      </section>

      <section id="about" className="shell landing-section" aria-labelledby="home-about">
        <SectionHeader title={home.aboutTitle} id="home-about" />
        <p className="landing-section-deck">{home.aboutIntro}</p>
        <Link href="/about#experience-heading" className="landing-link">View full experience</Link>
        <CareerJourney slides={journey} />
      </section>

      <section id="insights" className="front-insights" aria-labelledby="home-insights">
        <div className="shell landing-section">
          <SectionHeader label="Insights & perspectives" title={home.insightsTitle} id="home-insights" href="/insights" link="All insights" />
          {lead ? <div className="editorial-spread">
            <EditorialEntryLink story={toEntry(lead)} variant="lead" />
            <div className="editorial-briefs">
              {secondary.slice(0, 3).map((article) => <EditorialEntryLink key={article.id} story={toEntry(article)} variant="brief" />)}
            </div>
          </div> : <p className="empty-note">New writing will appear here.</p>}
        </div>
      </section>

      <section id="work" className="shell landing-section" aria-labelledby="home-work">
        <SectionHeader label="Projects & research" title={home.projectsTitle} id="home-work" href="/portfolio" link="All projects" />
        {projectLead ? <>
          <article className="front-project-feature">
            <div className="front-project-art"><EditorialImage src={projectLead.coverImageUrl || projectArtwork(projectLead.id) || "/editorial/strategy-graphic.webp"} alt="" sizes="(max-width: 760px) 100vw, 55vw" /></div>
            <div className="front-project-copy">
              <p className="kicker">{projectCategoryLabel(projectLead.id, projectLead.category)}</p>
              <h3>{projectLead.projectName}</h3>
              <p>{projectLead.summary || projectLead.problemStatement}</p>
              <Link href={`/portfolio/${projectLead.id}`} className="front-action">Explore project</Link>
            </div>
          </article>
          <div className="front-project-list">
            {projectList.slice(0, 3).map((project) => <article key={project.id}>
              <p className="kicker">{projectCategoryLabel(project.id, project.category)}</p>
              <h3><Link href={`/portfolio/${project.id}`}>{project.projectName}</Link></h3>
              <p>{project.summary || project.problemStatement}</p>
            </article>)}
          </div>
        </> : <p className="empty-note">Projects will appear here.</p>}
      </section>

      <section className="front-focus" aria-labelledby="home-focus">
        <div className="shell landing-section front-focus-grid">
          <div><p className="kicker">What I do</p><h2 className="landing-title" id="home-focus">Different perspectives.<br />Connected thinking.</h2></div>
          <div className="front-focus-list">{focus.map(({ title, detail, href }) => <article key={title}>
            <h3><Link href={href}>{title}</Link></h3><p>{detail}</p>
          </article>)}</div>
        </div>
      </section>

      <section id="life" className="shell landing-section" aria-labelledby="home-life">
        <SectionHeader label="Personal life" title="There’s more to life than work" id="home-life" href="/life" link="Explore personal life" />
        <p className="landing-section-deck">{home.lifePageIntro}</p>
        <div className="front-life">{homeLifeCards.map(({ name, detail, imageKey }, index) => <Link href={`/life?category=${encodeURIComponent(name)}`} prefetch={false}
          key={name} className="front-life-card" data-image={imageKey}>
          <div className="front-life-image"><EditorialImage src={home[imageKey]} alt=""
            sizes={index === 0 ? '(max-width: 760px) 94vw, (max-width: 1440px) 50vw, 690px' : '(max-width: 760px) 38vw, (max-width: 1440px) 22vw, 270px'} /></div>
          <div className="front-life-copy"><h3>{name} <ArrowUpRight size={16} aria-hidden="true" /></h3><p>{detail}</p></div>
        </Link>)}</div>
      </section>

      <section id="contact" className="front-contact" aria-labelledby="home-contact">
        <div className="shell landing-section">
          <div><p className="kicker">Get in touch</p><h2 className="landing-title" id="home-contact">{home.contactPageTitle}</h2><p className="landing-section-deck">{home.contactPageIntro}</p></div>
          <Link href="/contact" className="button button-dark">Contact me</Link>
        </div>
      </section>
    </>
  )
}
