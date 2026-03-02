'use client'

import { useState, useRef } from 'react'
import { createPortfolio } from '@/app/actions/portfolio'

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
                <div className={`p-4 rounded-lg mb-4 text-sm font-medium ${status.type === 'success' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
                    {status.message}
                </div>
            )}
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Project Name</label>
                <input type="text" name="projectName" required className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-3 py-2 text-white" />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Category</label>
                <input type="text" name="category" required className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-3 py-2 text-white" />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">PDF Attachment (Optional)</label>
                <input type="file" name="pdfFile" accept="application/pdf" className="w-full text-slate-300 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#10203a] file:text-white hover:file:bg-[#1e293b]" />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Problem Statement</label>
                <textarea name="problemStatement" required rows={3} className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-3 py-2 text-white" />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Methodology</label>
                <textarea name="methodology" required rows={3} className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-3 py-2 text-white" />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Key Results & Impact</label>
                <textarea name="keyResults" required rows={3} className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-3 py-2 text-white" />
            </div>
            <button type="submit" disabled={isPublishing} className="w-full bg-[#007bff] hover:bg-[#0056b3] disabled:opacity-50 disabled:cursor-not-allowed text-white py-2 rounded-lg font-medium transition-colors">
                {isPublishing ? 'Adding...' : 'Add Project'}
            </button>
        </form>
    )
}
