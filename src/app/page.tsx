import { PrismaClient } from '@prisma/client'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import Scene from '@/components/3d/Scene'
import { Suspense } from 'react'

const prisma = new PrismaClient()

export const dynamic = 'force-dynamic'

export default async function Home() {
  // Fetch latest insights
  const latestInsights = await prisma.article.findMany({
    take: 2,
    orderBy: { createdAt: 'desc' }
  })

  // Fetch featured portfolio projects
  const featuredProjects = await prisma.portfolio.findMany({
    take: 2,
    orderBy: { createdAt: 'desc' }
  })

  return (
    <div className="relative min-h-screen">
      <Suspense fallback={<div className="h-screen w-full bg-[#040b16]" />}>
        <Scene />
      </Suspense>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center -mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10 w-full">
          <h1
            className="text-5xl md:text-7xl font-sans font-bold tracking-tight text-white mb-6"
          >
            Putthipong <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#007bff] to-[#b026ff]">S.</span>
          </h1>
          <p
            className="mt-4 text-xl md:text-2xl text-slate-300 max-w-4xl mx-auto font-light leading-relaxed font-sans"
          >
            An Economics student specializing in quantitative analysis and financial modeling, leveraging advanced data tools and consulting experience to turn complex economic insights into actionable business strategies.
          </p>
          <div className="mt-10 flex justify-center gap-4">
            <Link href="/portfolio" className="px-8 py-3 bg-[#007bff] hover:bg-[#0056b3] text-white rounded-sm font-medium transition-colors border border-[#007bff]">
              View Projects & Research
            </Link>
            <Link href="/contact" className="px-8 py-3 bg-transparent hover:bg-white/10 text-white rounded-sm font-medium transition-colors border border-slate-500 hover:border-white">
              Contact Me
            </Link>
          </div>
        </div>
      </section>

      {/* Highlights Section */}
      <section className="bg-[#040b16] py-24 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">

            {/* Featured Insights */}
            <div>
              <div className="flex justify-between items-baseline mb-8 border-b border-[#1e293b] pb-4">
                <h2 className="text-3xl font-sans font-bold text-white">Latest Articles</h2>
                <Link href="/insights" className="text-[#007bff] hover:text-white flex items-center gap-2 text-sm transition-colors">
                  View All <ArrowRight size={16} />
                </Link>
              </div>
              <div className="space-y-6">
                {latestInsights.map((insight: any) => (
                  <Link href={`/insights/${insight.id}`} key={insight.id} className="block group">
                    <article className="bg-[#0a1526] p-6 rounded-lg border border-[#1e293b] hover:border-[#007bff] transition-colors">
                      <p className="text-[#b026ff] text-xs font-semibold tracking-wider uppercase mb-2">{insight.category}</p>
                      <h3 className="text-xl font-bold text-white group-hover:text-[#007bff] transition-colors mb-3">
                        {insight.title}
                      </h3>
                      <p className="text-slate-400 text-sm line-clamp-2">
                        {insight.executiveSummary}
                      </p>
                    </article>
                  </Link>
                ))}
              </div>
            </div>

            {/* Featured Portfolio */}
            <div>
              <div className="flex justify-between items-baseline mb-8 border-b border-[#1e293b] pb-4">
                <h2 className="text-3xl font-sans font-bold text-white">Projects & Research</h2>
                <Link href="/portfolio" className="text-[#007bff] hover:text-white flex items-center gap-2 text-sm transition-colors">
                  View All <ArrowRight size={16} />
                </Link>
              </div>
              <div className="space-y-6">
                {featuredProjects.map((project: any) => (
                  <Link href={`/portfolio`} key={project.id} className="block group">
                    <article className="bg-[#0a1526] p-6 rounded-lg border border-[#1e293b] hover:border-[#007bff] transition-colors">
                      <p className="text-[#007bff] text-xs font-semibold tracking-wider uppercase mb-2">{project.category}</p>
                      <h3 className="text-xl font-bold text-white group-hover:text-[#007bff] transition-colors mb-3">
                        {project.projectName}
                      </h3>
                      <p className="text-slate-400 text-sm line-clamp-2">
                        {project.problemStatement}
                      </p>
                    </article>
                  </Link>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>
    </div>
  )
}
