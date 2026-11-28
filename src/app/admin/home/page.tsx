import Link from 'next/link'
import prisma from '@/lib/prisma'
import { requireAdmin } from '@/lib/admin-session'
import { homeSettingKey, readHomeContent } from '@/lib/home-content'
import { HomeEditor } from './HomeEditor'

export const dynamic = 'force-dynamic'

export default async function AdminHomePage() {
  await requireAdmin()
  const [setting, articles] = await Promise.all([
    prisma.globalSetting.findUnique({ where: { key: homeSettingKey } }),
    prisma.article.findMany({ select: { id: true, title: true }, orderBy: { publishedDate: 'desc' } }),
  ])
  return (
    <div className="cms-page">
      <div className="section-heading"><h2>Site content</h2><Link href="/" className="text-link">View website</Link></div>
      <HomeEditor content={readHomeContent(setting?.value)} articles={articles} />
    </div>
  )
}
