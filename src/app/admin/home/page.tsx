import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import prisma from '@/lib/prisma'
import { requireAdmin } from '@/lib/admin-session'
import { getCachedAboutProfile, getCachedCareerEntries, getCachedPortfolioProjects } from '@/lib/dataCache'
import { careerSlides } from '@/lib/career-journey'
import { homeSettingKey, readHomeContent } from '@/lib/home-content'
import { prioritizeProjects, projectArtwork } from '@/lib/project-presentation'
import { HomeEditor } from './HomeEditor'
import './home-editor.css'

export const dynamic = 'force-dynamic'

export default async function AdminHomePage() {
  await requireAdmin()
  const [setting, articles, profile, career, projects] = await Promise.all([
    prisma.globalSetting.findUnique({ where: { key: homeSettingKey } }),
    prisma.article.findMany({ select: { id: true, title: true, category: true, coverImageUrl: true, executiveSummary: true }, orderBy: [{ publishedDate: 'desc' }, { id: 'asc' }] }),
    getCachedAboutProfile(), getCachedCareerEntries(), getCachedPortfolioProjects(),
  ])
  const experience = careerSlides(career).at(-1)
  const project = prioritizeProjects(projects)[0]
  return (
    <div className="cms-page">
      <header className="cms-page-heading">
        <div><h1>Site content</h1><p>Preview your edits before publishing them.</p></div>
        <Link href="/" target="_blank" className="button cms-secondary">View website <ArrowUpRight size={16} aria-hidden="true" /></Link>
      </header>
      <HomeEditor content={readHomeContent(setting?.value)} version={setting?.updatedAt.toISOString() ?? ''} articles={articles}
        portrait={profile.portrait} experience={experience && { title: experience.company, image: experience.image }}
        project={project && { title: project.projectName, image: project.coverImageUrl || projectArtwork(project.id) || '/editorial/strategy-graphic.webp' }} />
    </div>
  )
}
