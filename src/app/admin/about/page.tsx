import prisma from '@/lib/prisma'
import { User } from 'lucide-react'
import AdminAboutClient from './AdminAboutClient'

export const dynamic = 'force-dynamic'


export default async function AdminAboutPage() {
    const careerEntries = await prisma.careerEntry.findMany({
        orderBy: { sortOrder: 'asc' }
    })
    const achievements = await prisma.achievement.findMany({
        orderBy: { sortOrder: 'asc' }
    })
    const resumeSetting = await prisma.globalSetting.findUnique({ where: { key: 'resume_url' } })
    const bioSetting = await prisma.globalSetting.findUnique({ where: { key: 'about_bio' } })
    const initialResumeUrl = resumeSetting?.value || '/Putthipong_Sakunyangyuncharoen_Resume.pdf'
    const initialBio = bioSetting?.value || ""

    return (
        <div>
            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-slate-200">
                <User className="text-[#00508F]" size={28} />
                <h1 className="text-3xl font-serif text-[#0a1526]">Manage About Page</h1>
            </div>
            <AdminAboutClient
                initialCareerEntries={JSON.parse(JSON.stringify(careerEntries))}
                initialAchievements={JSON.parse(JSON.stringify(achievements))}
                initialResumeUrl={initialResumeUrl}
                initialBio={initialBio}
            />
        </div>
    )
}
