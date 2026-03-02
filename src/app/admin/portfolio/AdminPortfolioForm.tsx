'use client'

import { useState, useRef } from 'react'
import { createPortfolio } from '@/app/actions/portfolio'
import { Briefcase, FileText } from 'lucide-react'

export default function AdminPortfolioForm() {
    const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null)
    const [isPublishing, setIsPublishing] = useState(false)
    const formRef = useRef<HTMLFormElement>(null)

    async function handleSubmit(formData: FormData) {
        setIsPublishing(true)
        setStatus(null)
        try {
            const pdfFile = formData.get('pdfFile') as File | null
            if (pdfFile && pdfFile.name && pdfFile.size > 0) {
                setStatus({ type: 'success', message: 'Uploading attached PDF...' })
                const uploadData = new FormData()
                uploadData.append('file', pdfFile)
                uploadData.append('prefix', 'portfolio')

                const res = await fetch('/api/upload', { method: 'POST', body: uploadData })
                const data = await res.json()
                if (!res.ok) throw new Error(data.error || 'PDF upload failed')

                formData.set('pdfAttachmentUrl', data.url)
            }
            formData.delete('pdfFile') // Prevent server limits

            setStatus({ type: 'success', message: 'Publishing case study...' })
            await createPortfolio(formData)
            setStatus({ type: 'success', message: 'Portfolio project added successfully!' })
            formRef.current?.reset()
        } catch (error: any) {
            setStatus({ type: 'error', message: error.message || 'Failed to add project.' })
        } finally {
            setIsPublishing(false)
        }
    }

    return (
        <form ref={formRef} action={handleSubmit} className="space-y-4">
            {status && (
                <div className={`p-4 mb-4 text-sm font-medium ${status.type === 'success' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                    {status.message}
                </div>
            )}
            <div className="bg-slate-50 p-6 border border-slate-200 rounded-lg space-y-5 shadow-sm mb-6">
                <h3 className="text-[#051c2c] font-bold tracking-wide flex items-center gap-2 mb-4 border-b border-slate-200 pb-3">
                    <Briefcase size={18} className="text-[#00508F]" /> 1. Project Details
                </h3>
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Project Name</label>
                    <input type="text" name="projectName" required className="w-full bg-white border border-slate-300 px-3 py-2 text-[#051c2c] focus:outline-none focus:border-[#051c2c] transition-colors" />
                </div>
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Category</label>
                    <input type="text" name="category" required className="w-full bg-white border border-slate-300 px-3 py-2 text-[#051c2c] focus:outline-none focus:border-[#051c2c] transition-colors" />
                </div>
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">PDF Attachment (Optional)</label>
                    <input type="file" name="pdfFile" accept="application/pdf" className="w-full text-slate-600 text-xs file:mr-4 file:py-2 file:px-4 file:border-0 file:font-semibold file:bg-slate-200 file:text-[#051c2c] hover:file:bg-slate-300 cursor-pointer transition-colors" />
                </div>
            </div>

            <div className="bg-slate-50 p-6 border border-slate-200 rounded-lg space-y-5 shadow-sm mb-6">
                <h3 className="text-[#051c2c] font-bold tracking-wide flex items-center gap-2 mb-4 border-b border-slate-200 pb-3">
                    <FileText size={18} className="text-[#00508F]" /> 2. Content Sections
                </h3>
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Problem Statement</label>
                    <textarea name="problemStatement" required rows={3} className="w-full bg-white border border-slate-300 px-3 py-2 text-[#051c2c] focus:outline-none focus:border-[#051c2c] transition-colors resize-none" />
                </div>
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Methodology</label>
                    <textarea name="methodology" required rows={3} className="w-full bg-white border border-slate-300 px-3 py-2 text-[#051c2c] focus:outline-none focus:border-[#051c2c] transition-colors resize-none" />
                </div>
                <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">Key Results & Impact</label>
                    <textarea name="keyResults" required rows={3} className="w-full bg-white border border-slate-300 px-3 py-2 text-[#051c2c] focus:outline-none focus:border-[#051c2c] transition-colors resize-none" />
                </div>
            </div>
            <button type="submit" disabled={isPublishing} className="w-full bg-[#051c2c] hover:bg-[#00508F] disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 font-bold transition-all shadow-md hover:shadow-lg mt-4">
                {isPublishing ? 'Adding...' : 'Add Project'}
            </button>
        </form>
    )
}
