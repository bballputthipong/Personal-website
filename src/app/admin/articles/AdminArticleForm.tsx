'use client'

import { useState, useRef, useCallback } from 'react'
import { Sparkles, Bold, Italic, Heading1, Heading2, List, Image as ImageIcon } from 'lucide-react'
import { createArticle } from '@/app/actions/article'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'

const MenuBar = ({ editor, isUploading, setIsUploading }: { editor: any, isUploading: boolean, setIsUploading: (b: boolean) => void }) => {
    if (!editor) {
        return null
    }

    const addImage = () => {
        const input = document.createElement('input')
        input.type = 'file'
        input.accept = 'image/*'
        input.onchange = async () => {
            if (input.files?.length) {
                const file = input.files[0]
                const formData = new FormData()
                formData.append('image', file)
                setIsUploading(true)
                try {
                    const res = await fetch('/api/upload', {
                        method: 'POST',
                        body: formData
                    })
                    const data = await res.json()

                    if (data.url) {
                        editor.chain().focus().setImage({ src: data.url }).run()
                    }
                } catch (err) {
                    console.error('Upload failed', err)
                    alert('Image upload failed. Please try again.')
                } finally {
                    setIsUploading(false)
                }
            }
        }
        input.click()
    }

    return (
        <div className="flex flex-wrap gap-2 p-2 bg-[#1e293b] border-b border-[#334155] rounded-t-lg">
            <button
                type="button"
                onClick={() => editor.chain().focus().toggleBold().run()}
                className={`p-2 rounded hover:bg-[#334155] ${editor.isActive('bold') ? 'bg-[#334155] text-white' : 'text-slate-400'}`}
            >
                <Bold size={16} />
            </button>
            <button
                type="button"
                onClick={() => editor.chain().focus().toggleItalic().run()}
                className={`p-2 rounded hover:bg-[#334155] ${editor.isActive('italic') ? 'bg-[#334155] text-white' : 'text-slate-400'}`}
            >
                <Italic size={16} />
            </button>
            <div className="w-px h-6 bg-[#334155] my-auto mx-1" />
            <button
                type="button"
                onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                className={`p-2 rounded hover:bg-[#334155] ${editor.isActive('heading', { level: 1 }) ? 'bg-[#334155] text-white' : 'text-slate-400'}`}
            >
                <Heading1 size={16} />
            </button>
            <button
                type="button"
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                className={`p-2 rounded hover:bg-[#334155] ${editor.isActive('heading', { level: 2 }) ? 'bg-[#334155] text-white' : 'text-slate-400'}`}
            >
                <Heading2 size={16} />
            </button>
            <div className="w-px h-6 bg-[#334155] my-auto mx-1" />
            <button
                type="button"
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                className={`p-2 rounded hover:bg-[#334155] ${editor.isActive('bulletList') ? 'bg-[#334155] text-white' : 'text-slate-400'}`}
            >
                <List size={16} />
            </button>
            <div className="w-px h-6 bg-[#334155] my-auto mx-1" />
            <button
                type="button"
                onClick={addImage}
                disabled={isUploading}
                className={`p-2 rounded hover:bg-[#334155] ${isUploading ? 'opacity-50 cursor-not-allowed text-white' : 'text-slate-400'}`}
                title="Upload Inline Image"
            >
                {isUploading ? <span className="text-xs font-semibold">Uploading...</span> : <ImageIcon size={16} />}
            </button>
        </div>
    )
}

export default function AdminArticleForm() {
    const [title, setTitle] = useState('')
    const [category, setCategory] = useState('')
    const [isGenerating, setIsGenerating] = useState(false)
    const [isUploadingImage, setIsUploadingImage] = useState(false)

    const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null)
    const [isPublishing, setIsPublishing] = useState(false)

    const editor = useEditor({
        extensions: [
            StarterKit,
            Image,
        ],
        content: '<p>Start writing your article here...</p>',
        editorProps: {
            attributes: {
                class: 'prose prose-sm sm:prose-base lg:prose-lg xl:prose-2xl m-5 focus:outline-none min-h-[300px] text-white',
            },
        },
    })

    // Simple heuristic-based category suggestor to mimic AI
    const suggestCategory = () => {
        setIsGenerating(true)

        setTimeout(() => {
            const rawContent = editor?.getText() || ''
            const lowerContent = rawContent.toLowerCase()
            const lowerTitle = title.toLowerCase()
            const combined = lowerContent + " " + lowerTitle

            let suggested = "Strategy"
            if (combined.includes('market') || combined.includes('economy') || combined.includes('gdp')) {
                suggested = "Macroeconomics"
            } else if (combined.includes('stock') || combined.includes('finance') || combined.includes('equity')) {
                suggested = "Financial Markets"
            } else if (combined.includes('tech') || combined.includes('ai') || combined.includes('software')) {
                suggested = "Technology & AI"
            } else if (combined.includes('supply chain') || combined.includes('logistics')) {
                suggested = "Operations"
            }

            setCategory(suggested)
            setIsGenerating(false)
        }, 800)
    }

    async function handleSubmit(formData: FormData) {
        setIsPublishing(true)
        setStatus(null)
        try {
            if (!editor) throw new Error("Editor not initialized")

            // Append the raw TipTap HTML content to the form payload
            formData.set('content', editor.getHTML())

            await createArticle(formData)
            setStatus({ type: 'success', message: 'Article published successfully!' })
            setTitle('')
            setCategory('')
            editor.commands.setContent('<p>Start writing your article here...</p>')
        } catch (error: any) {
            setStatus({ type: 'error', message: error.message || 'Failed to publish article.' })
        } finally {
            setIsPublishing(false)
        }
    }

    return (
        <form action={handleSubmit} className="space-y-4 relative">
            {status && (
                <div className={`p-4 rounded-lg mb-4 text-sm font-medium ${status.type === 'success' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
                    {status.message}
                </div>
            )}
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Title</label>
                <input
                    type="text"
                    name="title"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-3 py-2 text-white"
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Category</label>
                <div className="flex gap-2">
                    <input
                        type="text"
                        name="category"
                        required
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="flex-1 bg-[#10203a] border border-[#1e293b] rounded-lg px-3 py-2 text-white"
                    />
                    <button
                        type="button"
                        onClick={suggestCategory}
                        disabled={isGenerating || (!title && !editor?.getText())}
                        className="px-4 py-2 bg-[#b026ff]/10 text-[#b026ff] hover:bg-[#b026ff]/20 border border-[#b026ff]/30 rounded-lg flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                        {isGenerating ? 'Analyzing...' : (
                            <>
                                <Sparkles size={16} className="mr-2" />
                                Suggest AI
                            </>
                        )}
                    </button>
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Cover Image (Optional)</label>
                <input type="file" name="imageFile" accept="image/*" className="w-full text-slate-300 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#10203a] file:text-white hover:file:bg-[#1e293b]" />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">PDF Attachment (Optional)</label>
                <input type="file" name="pdfFile" accept="application/pdf" className="w-full text-slate-300 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-[#10203a] file:text-white hover:file:bg-[#1e293b]" />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Executive Summary</label>
                <textarea name="executiveSummary" required rows={3} className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-3 py-2 text-white" />
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Content (Rich Text)</label>
                <p className="text-xs text-slate-500 mb-2">You can type naturally, and use the toolbar below to bold, italicize, or upload images directly into your text. The formatting will be preserved on the public article page.</p>
                <div className="bg-[#10203a] border border-[#1e293b] rounded-lg overflow-hidden flex flex-col">
                    <MenuBar editor={editor} isUploading={isUploadingImage} setIsUploading={setIsUploadingImage} />
                    <div className="bg-[#10203a] p-4 text-white min-h-[300px] overflow-y-auto tiptap-container border-t-0 focus-within:ring-2 focus-within:ring-[#007bff] transition-all">
                        <EditorContent editor={editor} />
                    </div>
                </div>
            </div>
            <button type="submit" disabled={isPublishing} className="w-full bg-[#007bff] hover:bg-[#0056b3] disabled:opacity-50 disabled:cursor-not-allowed text-white py-2 rounded-lg font-medium transition-colors mt-8">
                {isPublishing ? 'Publishing...' : 'Publish Article'}
            </button>
        </form>
    )
}
