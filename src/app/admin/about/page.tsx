import Link from 'next/link'
import { ExternalLink } from 'lucide-react'
import { getCachedAboutProfile, getCachedAchievements, getCachedCareerEntries, getCachedHome } from '@/lib/dataCache'
import AdminAboutClient from './AdminAboutClient'

export const dynamic = 'force-dynamic'

export default async function AdminAboutPage() {
  const [career, achievements, profile, home] = await Promise.all([
    getCachedCareerEntries(), getCachedAchievements(), getCachedAboutProfile(), getCachedHome(),
  ])

  return (
    <div>
      <header className="cms-page-heading">
        <div><h1>About</h1><p>Edit the profile, career history and achievements on your About page.</p></div>
        <Link href="/about" className="button cms-secondary" target="_blank" rel="noreferrer">
          View About page <ExternalLink size={16} aria-hidden="true" />
        </Link>
      </header>
      <AdminAboutClient career={career} achievements={achievements} profile={{ ...profile, intro: home.aboutPageIntro }} />
    </div>
  )
}
