'use client'

import { useState, useRef, useCallback } from 'react'
import { Sparkles, Bold, Italic, Heading1, Heading2, List, Image as ImageIcon } from 'lucide-react'
import { createArticle } from '@/app/actions/article'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'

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
                formData.append('file', file)
                formData.append('prefix', 'articles')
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
            Placeholder.configure({
                placeholder: 'Start writing your article here...',
            }),
        ],
        immediatelyRender: false,
        content: '',
        editorProps: {
            attributes: {
                class: 'prose prose-sm sm:prose-base m-5 focus:outline-none min-h-[500px] text-white',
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

            // 1. Handle Cover Image Upload
            const imageFile = formData.get('imageFile') as File | null
            if (imageFile && imageFile.name && imageFile.size > 0) {
                setStatus({ type: 'success', message: 'Uploading cover image...' })
                const uploadData = new FormData()
                uploadData.append('file', imageFile)
                uploadData.append('prefix', 'articles')
                const res = await fetch('/api/upload', { method: 'POST', body: uploadData })
                const data = await res.json()
                if (!res.ok) throw new Error(data.error || 'Cover image upload failed')
                formData.set('coverImageUrl', data.url)
            }
            formData.delete('imageFile')

            // 2. Handle PDF Upload
            const pdfFile = formData.get('pdfFile') as File | null
            if (pdfFile && pdfFile.name && pdfFile.size > 0) {
                setStatus({ type: 'success', message: 'Uploading attached PDF...' })
                const uploadData = new FormData()
                uploadData.append('file', pdfFile)
                uploadData.append('prefix', 'articles')
                const res = await fetch('/api/upload', { method: 'POST', body: uploadData })
                const data = await res.json()
                if (!res.ok) throw new Error(data.error || 'PDF upload failed')
                formData.set('pdfUrl', data.url)
            }
            formData.delete('pdfFile')

            setStatus({ type: 'success', message: 'Publishing article...' })
            await createArticle(formData)
            setStatus({ type: 'success', message: 'Article published successfully!' })
            setTitle('')
            setCategory('')
            editor.commands.setContent('')
        } catch (error: any) {
            setStatus({ type: 'error', message: error.message || 'Failed to publish article.' })
        } finally {
            setIsPublishing(false)
        }
    }

    return (
        <form action={handleSubmit} className="flex flex-col lg:flex-row gap-8 max-w-7xl mx-auto h-[calc(100vh-140px)]">

            {/* Main Writing Canvas (Left) */}
            <div className="flex-1 flex flex-col bg-[#040b16] rounded-xl border border-[#1e293b] shadow-2xl overflow-hidden relative">
                {/* Minimalist Toolbar */}
                <MenuBar editor={editor} isUploading={isUploadingImage} setIsUploading={setIsUploadingImage} />

                <div className="flex-1 overflow-y-auto p-8 sm:p-12 pb-32 custom-scrollbar">
                    {/* Title Input */}
                    <input
                        type="text"
                        name="title"
                        required
                        placeholder="Article Title..."
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full bg-transparent border-none text-2xl sm:text-3xl font-sans font-bold text-white placeholder-slate-700 focus:outline-none focus:ring-0 mb-6 px-0"
                    />

                    {/* Distraction-Free TipTap Editor */}
                    <div className="tiptap-container w-full max-w-none text-white focus-within:outline-none min-h-[600px] flex flex-col">
                        <EditorContent editor={editor} className="flex-1" />
                    </div>
                </div>
            </div>

            {/* Sticky Metadata Sidebar (Right) */}
            <div className="w-full lg:w-80 flex flex-col gap-6 overflow-y-auto p-1 custom-scrollbar">

                {status && (
                    <div className={`p-4 rounded-xl text-sm font-medium ${status.type === 'success' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
                        {status.message}
                    </div>
                )}

                <div className="bg-[#0a1526] p-6 rounded-xl border border-[#1e293b] space-y-5 shadow-lg">
                    <h3 className="text-white font-semibold tracking-wide flex items-center gap-2 mb-2">
                        <Sparkles size={16} className="text-[#b026ff]" /> Publication Settings
                    </h3>

                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Category</label>
                        <div className="flex flex-col gap-2">
                            <input
                                type="text"
                                name="category"
                                required
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-3 py-2 text-white outline-none focus:border-[#007bff] transition-colors"
                                placeholder="e.g. Macroeconomics"
                            />
                            <button
                                type="button"
                                onClick={suggestCategory}
                                disabled={isGenerating || (!title && !editor?.getText())}
                                className="w-full py-2 bg-[#b026ff]/10 text-[#b026ff] hover:bg-[#b026ff]/20 border border-[#b026ff]/30 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isGenerating ? 'Analyzing...' : 'Auto-Suggest Category'}
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Executive Summary</label>
                        <textarea
                            name="executiveSummary"
                            required
                            rows={4}
                            placeholder="A concise summary..."
                            className="w-full bg-[#10203a] border border-[#1e293b] rounded-lg px-3 py-2 text-white outline-none focus:border-[#007bff] transition-colors resize-none"
                        />
                    </div>
                </div>

                <div className="bg-[#0a1526] p-6 rounded-xl border border-[#1e293b] space-y-5 shadow-lg">
                    <h3 className="text-white font-semibold tracking-wide text-sm mb-2">Media Attachments</h3>

                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">Cover Image</label>
                        <input
                            type="file"
                            name="imageFile"
                            accept="image/*"
                            className="w-full text-slate-400 text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#1e293b] file:text-white hover:file:bg-[#334155] cursor-pointer"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1.5 uppercase tracking-wider">PDF Original</label>
                        <input
                            type="file"
                            name="pdfFile"
                            accept="application/pdf"
                            className="w-full text-slate-400 text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#1e293b] file:text-white hover:file:bg-[#334155] cursor-pointer"
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={isPublishing}
                    className="w-full bg-[#007bff] hover:bg-[#0056b3] disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-xl font-bold tracking-wide transition-all shadow-lg shadow-[#007bff]/20 mt-auto"
                >
                    {isPublishing ? 'Publishing...' : 'Publish Article'}
                </button>
            </div>

            <style jsx global>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background-color: #1e293b;
                    border-radius: 10px;
                }
                /* Tiptap removes the default outline, just ensuring it */
                .ProseMirror:focus {
                    outline: none;
                }
                .ProseMirror h1, .ProseMirror h2, .ProseMirror h3, .ProseMirror h4 {
                    color: white !important;
                }
                /* Placeholder styling */
                .tiptap p.is-editor-empty:first-child::before {
                    color: #475569;
                    content: attr(data-placeholder);
                    float: left;
                    height: 0;
                    pointer-events: none;
                }
            `}</style>
        </form>
    )
}
