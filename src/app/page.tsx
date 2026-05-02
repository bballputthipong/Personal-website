import Link from 'next/link'
import { ArrowRight, Briefcase, BookOpen, Code2, TrendingUp } from 'lucide-react'
import Scene from '@/components/3d/Scene'
import { Suspense } from 'react'
import HomeCarousel from '@/components/home/HomeCarousel'
import { getCachedArticles, getCachedPortfolioProjects } from '@/lib/dataCache'

// Remove force-dynamic to allow Next.js to cache the page
// We still use cached data functions with revalidation.
export const revalidate = 60;

export default async function Home() {
  // Use cached queries for max speed
  const [latestInsights, featuredProjects] = await Promise.all([
    getCachedArticles().catch(() => []),
    getCachedPortfolioProjects().catch(() => []),
  ])

  const articleItems = (latestInsights || []).slice(0, 6).map((insight: any) => ({
    id: insight.id,
    title: insight.title,
    category: insight.category,
    summary: insight.executiveSummary,
    href: `/insights/${insight.id}`,
    coverImageUrl: insight.coverImageUrl,
  }))

  const projectItems = (featuredProjects || []).slice(0, 6).map((project: any) => ({
    id: project.id,
    title: project.projectName,
    category: project.category,
    summary: project.problemStatement,
    href: `/portfolio`,
    coverImageUrl: null,
  }))

  return (
    <div className="relative min-h-screen bg-transparent">
      <Suspense fallback={<div className="absolute inset-0 bg-[#0a1526]" />}>
        <Scene />
      </Suspense>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center -mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center z-10 w-full relative">
          <h1 className="text-5xl md:text-7xl font-sans font-bold tracking-tight text-white mb-6 drop-shadow-lg">
            Putthipong <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#06b6d4] to-[#6366f1]">S.</span>
          </h1>
          <p className="mt-4 text-lg md:text-xl text-slate-300/90 max-w-3xl mx-auto font-light leading-relaxed font-serif italic tracking-wide drop-shadow-md">
            An Economics student specializing in quantitative analysis and financial modeling, leveraging advanced data tools and consulting experience to turn complex economic insights into actionable business strategies.
          </p>
          <div className="mt-10 flex justify-center gap-4">
            <Link href="/portfolio" className="px-8 py-3 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white font-medium transition-all border border-white/20 hover:border-white/40">
              View Projects & Research
            </Link>
            <Link href="/contact" className="px-8 py-3 bg-transparent hover:bg-white/5 text-slate-300 font-medium transition-all border border-slate-500/30 hover:border-slate-400/50 hover:text-white">
              Contact Me
            </Link>
          </div>
        </div>
      </section>

      {/* What I Do — New Section */}
      <section className="relative z-10 bg-[#0a1526] border-t border-white/10 py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-serif font-bold text-white mb-4">What I Do</h2>
          <p className="text-slate-400 mb-12 max-w-2xl">Combining economics, data science, and strategic consulting to deliver actionable insights.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: TrendingUp, title: 'Financial Analysis', desc: 'Equity research, valuation modeling, and market analysis using quantitative frameworks.', color: '#06b6d4' },
              { icon: Briefcase, title: 'Strategy Consulting', desc: 'Business strategy, market entry, and organizational transformation for leading firms.', color: '#6366f1' },
              { icon: Code2, title: 'Data & AI', desc: 'Python, NLP, and machine learning applied to financial data and textual analysis.', color: '#8b5cf6' },
              { icon: BookOpen, title: 'Economic Research', desc: 'Macroeconomic modeling, DSGE, and public finance policy analysis.', color: '#14b8a6' },
            ].map((item) => {
              const Icon = item.icon
              return (
                <div key={item.title} className="bg-white/[0.03] border border-white/[0.08] p-8 hover:bg-white/[0.06] hover:border-white/[0.15] transition-all group">
                  <div className="w-12 h-12 flex items-center justify-center mb-6" style={{ background: `${item.color}15` }}>
                    <Icon size={24} style={{ color: item.color }} />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-3 group-hover:text-[#06b6d4] transition-colors">{item.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Carousel Sections */}
      <section className="bg-white py-24 relative z-10 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
          <HomeCarousel title="Latest Articles" viewAllHref="/insights" items={articleItems} />
          <HomeCarousel title="Projects & Research" viewAllHref="/portfolio" items={projectItems} />
        </div>
      </section>
    </div>
  )
}
