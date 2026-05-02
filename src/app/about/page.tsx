import prisma from '@/lib/prisma'
import { Download, Briefcase, GraduationCap, Award, Trophy, ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import AboutTimeline from './AboutTimeline'
import { extractYearForSort } from '@/lib/sortExperience'
import { getCachedCareerEntries, getCachedAchievements, getCachedResumeUrl, getCachedBio } from '@/lib/dataCache'

export const dynamic = 'force-dynamic'

export default async function AboutPage() {
    // Use cached queries for max speed
    const [careerEntries, achievements, resumeUrl, bio] = await Promise.all([
        getCachedCareerEntries().catch(() => []),
        getCachedAchievements().catch(() => []),
        getCachedResumeUrl().catch(() => ''),
        getCachedBio().catch(() => '')
    ])

    const workExperience = careerEntries
        .filter(e => e.type === 'work')
        .sort((a, b) => {
            const ya = extractYearForSort(a.year)
            const yb = extractYearForSort(b.year)
            if (ya !== yb) return yb - ya // descending
            return a.sortOrder - b.sortOrder
        })
        .map(e => ({ ...e, hasContent: !!e.content }))

    const education = careerEntries
        .filter(e => e.type === 'education')
        .sort((a, b) => {
            const ya = extractYearForSort(a.year)
            const yb = extractYearForSort(b.year)
            if (ya !== yb) return yb - ya
            return a.sortOrder - b.sortOrder
        })
        .map(e => ({ ...e, hasContent: !!e.content }))

    const skills = [
        { category: 'Analysis & Economics', items: ['DSGE Modeling', 'Panel Data Regression', 'Time-Series Modeling', 'Hedonic Pricing', 'Financial Feasibility'] },
        { category: 'Strategy & Business', items: ['Market Gap Analysis', 'B2B Growth Strategy', 'Financial Projection', 'Content Creation & Storytelling'] },
        { category: 'Tools & Software', items: ['Adobe Photoshop', 'Illustrator', 'Google Workspace', 'Notion'] },
    ]

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">

                {/* Left Column: Bio & Skills */}
                <div className="lg:col-span-1">
                    <div className="sticky top-28">
                        <div className="flex items-center gap-6 mb-8">
                            <div className="relative w-24 h-24 overflow-hidden border-2 border-slate-200 shrink-0">
                                <Image src="/uploads/profile-pic.jpg" alt="Putthipong Sakunyangyuncharoen" fill className="object-cover" />
                            </div>
                            <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#051c2c] leading-tight">Putthipong<br />S.</h1>
                        </div>

                        <p className="text-slate-600 text-xl font-serif font-light mb-8 leading-relaxed italic whitespace-pre-wrap">
                            {bio}
                        </p>

                        <a
                            href={resumeUrl} target="_blank" rel="noopener noreferrer"
                            className="inline-flex items-center justify-center px-6 py-3 bg-[#051c2c] hover:bg-[#007bff] text-white font-medium transition-colors w-full mb-12 shadow-md hover:shadow-lg"
                        >
                            <Download size={20} className="mr-2" />
                            Download Full CV
                        </a>

                        <h3 className="text-xl font-bold text-[#051c2c] mb-6 flex items-center gap-2">
                            <Award className="text-[#007bff]" /> Core Capabilities
                        </h3>

                        <div className="space-y-6">
                            {skills.map((skillGroup) => (
                                <div key={skillGroup.category}>
                                    <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-3">{skillGroup.category}</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {skillGroup.items.map((item) => (
                                            <span key={item} className="px-3 py-1 bg-slate-50 border border-[#007bff]/20 text-[#007bff] text-[13px] font-semibold tracking-wide shadow-sm">
                                                {item}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column: Timeline */}
                <div className="lg:col-span-2 space-y-16">
                    {/* Career Section */}
                    <section>
                        <h2 className="text-3xl font-serif font-bold text-[#051c2c] mb-10 border-b-2 border-slate-200 pb-4 flex items-center gap-3">
                            <Briefcase className="text-[#007bff]" size={28} /> Career Journey
                        </h2>
                        <AboutTimeline items={workExperience} />
                    </section>

                    {/* Education Section */}
                    <section>
                        <h2 className="text-3xl font-serif font-bold text-[#051c2c] mb-10 border-b-2 border-slate-200 pb-4 flex items-center gap-3">
                            <GraduationCap className="text-[#007bff]" size={28} /> Education
                        </h2>
                        <AboutTimeline items={education} />
                    </section>

                    {/* Achievements Section */}
                    {achievements.length > 0 && (
                        <section>
                            <h2 className="text-3xl font-serif font-bold text-[#051c2c] mb-10 border-b-2 border-slate-200 pb-4 flex items-center gap-3">
                                <Trophy className="text-[#007bff]" size={28} /> Achievements
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {achievements.map((ach) => (
                                    <div key={ach.id} className="bg-white p-6 border border-slate-200 shadow-sm hover:shadow-md transition-shadow hover:border-[#007bff]/30">
                                        <div className="flex items-start gap-4">
                                            <div className="w-10 h-10 bg-[#007bff]/10 flex items-center justify-center shrink-0">
                                                <Trophy size={20} className="text-[#007bff]" />
                                            </div>
                                            <div>
                                                {ach.year && <span className="text-[#007bff] font-bold text-xs tracking-widest uppercase">{ach.year}</span>}
                                                <h3 className="text-lg font-bold text-[#051c2c] mt-1">{ach.title}</h3>
                                                <div className="text-slate-600 text-sm mt-2 leading-relaxed" dangerouslySetInnerHTML={{ __html: ach.description }} />
                                                {ach.content && (
                                                    <Link href={`/about/${ach.id}`}
                                                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#007bff] hover:text-[#051c2c] transition-colors mt-3 group/link">
                                                        Explore More <ArrowRight size={14} className="group-hover/link:translate-x-1 transition-transform" />
                                                    </Link>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </div>
            </div>
        </div>
    )
}
