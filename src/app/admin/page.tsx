import Link from 'next/link'
import prisma from '@/lib/prisma'
import { ArrowUpRight, BookOpenText, BriefcaseBusiness, Images } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function AdminDashboard() {
  const [articles, projects, life] = await Promise.all([prisma.article.count(), prisma.portfolio.count(), prisma.life.count()])
  const sections = [
    { label: 'Insights', href: '/admin/articles', total: articles, unit: 'articles', Icon: BookOpenText },
    { label: 'Projects & Research', href: '/admin/portfolio', total: projects, unit: 'projects', Icon: BriefcaseBusiness },
    { label: 'Life', href: '/admin/life', total: life, unit: 'entries', Icon: Images },
  ]
  return <div>
    <header className="cms-page-heading">
      <div><h1>Dashboard</h1><p>Manage the content on your portfolio.</p></div>
      <Link href="/admin/articles/new" className="button button-dark">New article</Link>
    </header>
    <div className="cms-dashboard-grid">
      {sections.map(({ label, href, total, unit, Icon }) => <Link key={href} href={href} className="cms-dashboard-card">
        <Icon size={22} aria-hidden="true" /><div><h2>{label}</h2><p>{total} {unit}</p></div><ArrowUpRight size={17} aria-hidden="true" />
      </Link>)}
    </div>
  </div>
}
