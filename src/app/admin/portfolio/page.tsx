import { PrismaClient } from '@prisma/client'
import { deletePortfolio } from '@/app/actions/portfolio'
import { Trash2 } from 'lucide-react'
import AdminPortfolioForm from './AdminPortfolioForm'

export const dynamic = 'force-dynamic';

const prisma = new PrismaClient()

export default async function AdminPortfolioPage() {
    const projects = await prisma.portfolio.findMany({
        orderBy: { createdAt: 'desc' }
    })

    return (
        <div>
            <h1 className="text-3xl font-serif text-white mb-8">Manage Projects & Research</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 bg-[#0a1526] p-6 rounded-xl border border-[#1e293b]">
                    <h2 className="text-xl font-bold text-white mb-6">New Project</h2>
                    <AdminPortfolioForm />
                </div>

                <div className="lg:col-span-2 space-y-4">
                    <h2 className="text-xl font-bold text-white mb-6">Existing Projects</h2>
                    {projects.map((project: any) => (
                        <div key={project.id} className="bg-[#0a1526] p-4 rounded-xl border border-[#1e293b] flex justify-between items-start group">
                            <div>
                                <span className="text-xs text-[#007bff] font-bold uppercase tracking-wider">{project.category}</span>
                                <h3 className="text-lg font-medium text-white line-clamp-1">{project.projectName}</h3>
                                <p className="text-sm text-slate-500 line-clamp-1">{project.problemStatement}</p>
                            </div>
                            <form action={async () => {
                                'use server'
                                await deletePortfolio(project.id)
                            }}>
                                <button type="submit" className="text-slate-500 hover:text-red-500 p-2 opacity-0 group-hover:opacity-100 transition-all">
                                    <Trash2 size={18} />
                                </button>
                            </form>
                        </div>
                    ))}
                    {projects.length === 0 && <p className="text-slate-500">No projects added yet.</p>}
                </div>
            </div>
        </div>
    )
}
