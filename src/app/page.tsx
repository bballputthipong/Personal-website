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
    <div className="relative min-h-screen bg-transparent">
      <Suspense fallback={<div className="absolute inset-0 bg-slate-50" />}>
        <Scene />
      </Suspense>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center -mt-20">
        {/* Glow behind text to ensure readability over particles */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.9)_0%,rgba(255,255,255,0)_60%)] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10 w-full relative">
          <h1
            className="text-5xl md:text-7xl font-sans font-bold tracking-tight text-[#0a1526] mb-6 drop-shadow-sm"
          >
            Putthipong <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#007bff] to-[#0a1526]">S.</span>
          </h1>
          <p
            className="mt-4 text-xl md:text-2xl text-slate-700 max-w-4xl mx-auto font-medium leading-relaxed font-sans drop-shadow-sm"
          >
            An Economics student specializing in quantitative analysis and financial modeling, leveraging advanced data tools and consulting experience to turn complex economic insights into actionable business strategies.
          </p>
          <div className="mt-10 flex justify-center gap-4">
            <Link href="/portfolio" className="px-8 py-3 bg-[#051c2c] hover:bg-[#00508F] text-white font-medium transition-colors border border-[#051c2c] hover:border-[#00508F]">
              View Projects & Research
            </Link>
            <Link href="/contact" className="px-8 py-3 bg-transparent hover:bg-slate-50 text-slate-700 font-medium transition-colors border border-slate-300 hover:border-[#051c2c] hover:text-[#051c2c]">
              Contact Me
            </Link>
          </div>
        </div>
      </section>

      {/* Highlights Section */}
      <section className="bg-white py-24 relative z-10 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">

            {/* Featured Insights */}
            <div>
              <div className="flex justify-between items-baseline mb-8 border-b border-slate-200 pb-4">
                <h2 className="text-3xl font-sans font-bold text-[#051c2c]">Latest Articles</h2>
                <Link href="/insights" className="text-[#00508F] hover:text-[#051c2c] flex items-center gap-2 text-sm transition-colors">
                  View All <ArrowRight size={16} />
                </Link>
              </div>
              <div className="space-y-6">
                {latestInsights.map((insight: any) => (
                  <Link href={`/insights/${insight.id}`} key={insight.id} className="block group">
                    <article className="bg-white p-6 border border-slate-300 hover:border-[#051c2c] transition-colors shadow-sm">
                      <p className="text-[#00508F] text-xs font-semibold tracking-wider uppercase mb-2">{insight.category}</p>
                      <h3 className="text-xl font-serif font-bold text-[#051c2c] group-hover:text-[#00508F] transition-colors mb-3">
                        {insight.title}
                      </h3>
                      <p className="text-slate-600 text-sm line-clamp-2">
                        {insight.executiveSummary}
                      </p>
                    </article>
                  </Link>
                ))}
              </div>
            </div>

            {/* Featured Portfolio */}
            <div>
              <div className="flex justify-between items-baseline mb-8 border-b border-slate-200 pb-4">
                <h2 className="text-3xl font-sans font-bold text-[#051c2c]">Projects & Research</h2>
                <Link href="/portfolio" className="text-[#00508F] hover:text-[#051c2c] flex items-center gap-2 text-sm transition-colors">
                  View All <ArrowRight size={16} />
                </Link>
              </div>
              <div className="space-y-6">
                {featuredProjects.map((project: any) => (
                  <Link href={`/portfolio`} key={project.id} className="block group">
                    <article className="bg-white p-6 border border-slate-300 hover:border-[#051c2c] transition-colors shadow-sm">
                      <p className="text-slate-500 text-xs font-semibold tracking-wider uppercase mb-2">{project.category}</p>
                      <h3 className="text-xl font-serif font-bold text-[#051c2c] group-hover:text-[#00508F] transition-colors mb-3">
                        {project.projectName}
                      </h3>
                      <p className="text-slate-600 text-sm line-clamp-2">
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
