import { PrismaClient } from '@prisma/client'
import { FileDown, ChevronRight } from 'lucide-react'

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient()

export default async function PortfolioPage() {
    const projects = await prisma.portfolio.findMany({
        orderBy: { createdAt: 'desc' }
    })

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-16">
                <h1 className="text-4xl font-serif font-bold text-white mb-4">Case Studies & Projects</h1>
                <p className="text-xl text-slate-300 font-light max-w-3xl">
                    A showcase of consulting engagements, financial models, and strategic implementations.
                </p>
            </div>

            <div className="space-y-16">
                {projects.map((project: any, index: number) => (
                    <article key={project.id} className="relative group">
                        {/* Connecting Line for Timeline feel */}
                        {index !== projects.length - 1 && (
                            <div className="absolute left-[2.5rem] top-24 bottom-[-4rem] w-px bg-[#1e293b] hidden md:block" />
                        )}

                        <div className="flex flex-col md:flex-row gap-8 items-start">
                            {/* Marker */}
                            <div className="hidden md:flex flex-shrink-0 w-20 h-20 bg-[#0a1526] border border-[#1e293b] rounded-2xl items-center justify-center group-hover:border-[#007bff] transition-colors shadow-lg z-10">
                                <ChevronRight className="text-[#007bff]" size={32} />
                            </div>

                            {/* Content Card */}
                            <div className="flex-1 bg-[#0a1526] border border-[#1e293b] p-8 rounded-2xl shadow-xl group-hover:border-slate-700 transition-colors">
                                <div className="flex flex-col lg:flex-row justify-between lg:items-center mb-6 gap-4">
                                    <div>
                                        <span className="inline-block px-3 py-1 bg-[#007bff]/10 text-[#007bff] text-xs font-semibold uppercase tracking-wider rounded-full border border-[#007bff]/20 mb-3">
                                            {project.category}
                                        </span>
                                        <h2 className="text-2xl font-serif font-bold text-white">{project.projectName}</h2>
                                    </div>

                                    {project.pdfAttachmentUrl && (
                                        <a
                                            href={`/api/blob?url=${encodeURIComponent(project.pdfAttachmentUrl)}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center justify-center px-4 py-2 bg-[#10203a] hover:bg-[#1a3359] text-[#007bff] border border-[#007bff]/30 rounded-lg text-sm font-medium transition-colors whitespace-nowrap"
                                        >
                                            <FileDown size={18} className="mr-2" />
                                            Download Report
                                        </a>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                    <div className="md:col-span-1 border-l-2 border-[#1e293b] pl-4">
                                        <h4 className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-2">Context & Problem</h4>
                                        <p className="text-slate-300 text-sm leading-relaxed">{project.problemStatement}</p>
                                    </div>
                                    <div className="md:col-span-1 border-l-2 border-[#1e293b] pl-4">
                                        <h4 className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-2">Methodology</h4>
                                        <p className="text-slate-300 text-sm leading-relaxed">{project.methodology}</p>
                                    </div>
                                    <div className="md:col-span-1 border-l-2 border-[#b026ff]/30 pl-4 bg-gradient-to-r from-[#b026ff]/5 to-transparent">
                                        <h4 className="text-[#b026ff] text-xs font-bold uppercase tracking-widest mb-2">Impact & Results</h4>
                                        <p className="text-slate-200 text-sm leading-relaxed font-medium">{project.keyResults}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </article>
                ))}
            </div>
        </div>
    )
}
