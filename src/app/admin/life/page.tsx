import { Trash2 } from 'lucide-react'
import AdminLifeForm from "./AdminLifeForm";
import prisma from '@/lib/prisma'
;
import { deleteLife } from '@/app/actions/life';

export const dynamic = 'force-dynamic';


export default async function AdminLifePage() {
    const entries = await prisma.life.findMany({
        orderBy: { createdAt: 'desc' }
    })

    const lifeCategoryNames = ['The Bookshelf', 'The Physical', 'The Studio', 'The Culture']
    const allCategories = await prisma.category.findMany({
        where: { name: { in: lifeCategoryNames } },
        orderBy: { name: 'asc' }
    })

    return (
        <div>
            <h1 className="text-3xl font-serif text-[#051c2c] mb-8">Manage Personal Life</h1>

            <div className="flex flex-col gap-12">
                {/* Full-width editor form matching Articles page layout */}
                <div className="w-full bg-white p-6 border border-slate-200 shadow-sm">
                    <h2 className="text-xl font-bold text-[#051c2c] mb-6">New Entry</h2>
                    <AdminLifeForm allCategories={allCategories} />
                </div>

                {/* Recent Logs — below editor */}
                <div className="w-full space-y-4">
                    <h2 className="text-xl font-bold text-[#051c2c] mb-6 border-t border-slate-200 pt-8">Recent Logs</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {entries.map((entry: any) => (
                            <div key={entry.id} className="bg-white p-4 border border-slate-200 flex flex-col justify-between items-start group relative hover:border-[#051c2c] hover:shadow-md transition-all">
                                <div className="mb-4">
                                    <span className="text-xs text-[#00508F] font-bold uppercase tracking-wider">{entry.postType || 'LIFE'}</span>
                                    <h3 className="text-lg font-medium text-[#051c2c] line-clamp-2 mt-1 mb-2">{entry.title}</h3>
                                    <p className="text-sm text-slate-500 line-clamp-3">{entry.executiveSummary || entry.content.substring(0, 100).replace(/<[^>]*>?/gm, '')}...</p>
                                </div>
                                <form action={async () => {
                                    'use server'
                                    await deleteLife(entry.id)
                                }} className="absolute top-4 right-4">
                                    <button type="submit" title="Delete Entry" className="bg-white/80 backdrop-blur text-slate-400 hover:text-red-500 hover:bg-red-50 p-2 opacity-0 group-hover:opacity-100 transition-all border border-slate-200 group-hover:border-red-200">
                                        <Trash2 size={16} />
                                    </button>
                                </form>
                            </div>
                        ))}
                    </div>
                    {entries.length === 0 && <p className="text-slate-500">No logs added yet.</p>}
                </div>
            </div>
        </div>
    )
}
