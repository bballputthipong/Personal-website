'use client'

import { useState, useRef } from 'react'
import { createLife } from '@/app/actions/life'

export default function AdminLifeForm() {
    const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null)
    const [isPublishing, setIsPublishing] = useState(false)
    const formRef = useRef<HTMLFormElement>(null)

    async function handleSubmit(formData: FormData) {
        setIsPublishing(true)
        setStatus(null)
        try {
            const imageFile = formData.get('imageFile') as File | null
            if (imageFile && imageFile.name && imageFile.size > 0) {
                setStatus({ type: 'success', message: 'Uploading image...' })
                const uploadData = new FormData()
                uploadData.append('file', imageFile)
                uploadData.append('prefix', 'life')

                const res = await fetch('/api/upload', { method: 'POST', body: uploadData })
                const data = await res.json()
                if (!res.ok) throw new Error(data.error || 'Image upload failed')

                formData.set('imageUrl', data.url)
            }
            formData.delete('imageFile') // Do not send raw file to Edge function

            setStatus({ type: 'success', message: 'Publishing entry...' })
            await createLife(formData)
            setStatus({ type: 'success', message: 'Log added successfully!' })
            formRef.current?.reset()
        } catch (error: any) {
            setStatus({ type: 'error', message: error.message || 'Failed to add log.' })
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
                <label className="block text-sm font-medium text-slate-300 mb-1">Post Type</label>
                <select name="postType" className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-3 py-2 text-white">
                    <option value="Run">Run</option>
                    <option value="Book">Book</option>
                    <option value="Climb">Climb</option>
                    <option value="Travel">Travel</option>
                </select>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Title</label>
                <input type="text" name="title" required className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-3 py-2 text-white" />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Cover Image (Optional)</label>
                <input type="file" name="imageFile" accept="image/*" className="w-full text-slate-300 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#10203a] file:text-white hover:file:bg-[#1e293b]" />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Review/Notes</label>
                <textarea name="content" required rows={4} className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-3 py-2 text-white" />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Rating (1-5, Optional)</label>
                <input type="number" name="rating" min="1" max="5" className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-3 py-2 text-white" />
            </div>
            <button type="submit" disabled={isPublishing} className="w-full bg-[#b026ff] hover:bg-[#8a1ecc] disabled:opacity-50 disabled:cursor-not-allowed text-white py-2 rounded-lg font-medium transition-colors">
                {isPublishing ? 'Adding...' : 'Add Log'}
            </button>
        </form>
    )
}
