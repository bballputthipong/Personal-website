import { FileDown, ChevronRight } from 'lucide-react'
import { getCachedPortfolioProjects } from '@/lib/dataCache'

export const revalidate = 60;

export default async function PortfolioPage() {
    // Use cached query with max speed fallback
    const projects = await getCachedPortfolioProjects().catch(() => [])
    const safeProjects = projects || []

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-16">
                <h1 className="text-4xl font-serif font-bold text-[#051c2c] mb-4">Projects & Research</h1>
                <p className="text-xl text-slate-600 font-light max-w-3xl">
                    A showcase of consulting engagements, financial models, and strategic implementations.
                </p>
            </div>

            <div className="space-y-16">
                {safeProjects.map((project: any, index: number) => (
                    <article key={project.id} className="relative group">
                        {/* Connecting Line for Timeline feel */}
                        {index !== safeProjects.length - 1 && (
                            <div className="absolute left-[2.5rem] top-24 bottom-[-4rem] w-px bg-slate-200 hidden md:block" />
                        )}

                        <div className="flex flex-col md:flex-row gap-8 items-start">
                            {/* Marker */}
                            <div className="hidden md:flex flex-shrink-0 w-20 h-20 bg-white border border-slate-300 items-center justify-center group-hover:border-[#051c2c] transition-colors shadow-sm z-10">
                                <ChevronRight className="text-[#051c2c]" size={32} />
                            </div>

                            {/* Content Card */}
                            <div className="flex-1 bg-white border border-slate-300 p-8 shadow-sm group-hover:border-[#051c2c] group-hover:shadow-md transition-all">
                                <div className="flex flex-col lg:flex-row justify-between lg:items-center mb-6 gap-4">
                                    <div>
                                        <span className="inline-block px-3 py-1 bg-slate-50 text-[#00508F] text-xs font-semibold uppercase tracking-wider border border-slate-300 mb-3">
                                            {project.category}
                                        </span>
                                        <h2 className="text-2xl font-serif font-bold text-[#051c2c]">{project.projectName}</h2>
                                    </div>

                                    {project.pdfAttachmentUrl && (
                                        <a
                                            href={project.pdfAttachmentUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center justify-center px-4 py-2 bg-white hover:bg-slate-50 text-[#00508F] border border-slate-300 hover:border-[#051c2c] text-sm font-medium transition-colors whitespace-nowrap"
                                        >
                                            <FileDown size={18} className="mr-2" />
                                            Download Report
                                        </a>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                    <div className="md:col-span-1 border-l-2 border-slate-300 pl-4">
                                        <h4 className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-2">Context & Problem</h4>
                                        <p className="text-slate-600 text-sm leading-relaxed">{project.problemStatement}</p>
                                    </div>
                                    <div className="md:col-span-1 border-l-2 border-slate-300 pl-4">
                                        <h4 className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-2">Methodology</h4>
                                        <p className="text-slate-600 text-sm leading-relaxed">{project.methodology}</p>
                                    </div>
                                    <div className="md:col-span-1 border-l-2 border-[#051c2c] pl-4 bg-gradient-to-r from-slate-50 to-transparent py-2">
                                        <h4 className="text-[#051c2c] text-xs font-bold uppercase tracking-widest mb-2">Impact & Results</h4>
                                        <p className="text-slate-800 text-sm leading-relaxed font-medium">{project.keyResults}</p>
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
