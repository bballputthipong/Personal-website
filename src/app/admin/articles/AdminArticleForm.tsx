'use client'

import { useState } from 'react'
import {
    Sparkles, Bold, Italic, Strikethrough, Code, Heading1, Heading2, Heading3, Heading4,
    List, ListOrdered, Quote, Minus, Undo2, Redo2, Image as ImageIcon, BarChart2
} from 'lucide-react'
import { createArticle } from '@/app/actions/article'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import { TextStyle } from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'
import { HtmlBoxExtension } from '@/components/admin/ChartBlockExtension'

const ToolBtn = ({ onClick, active, title, children }: { onClick: () => void, active?: boolean, title: string, children: React.ReactNode }) => (
    <button
        type="button"
        onClick={onClick}
        title={title}
        className={`p-2 rounded transition-colors text-sm ${active ? 'bg-[#051c2c] text-white' : 'text-slate-500 hover:bg-slate-200'}`}
    >
        {children}
    </button>
)

const Sep = () => <div className="w-px h-6 bg-slate-300 my-auto mx-1" />

const TextColorBtn = ({ editor, color, label }: { editor: any, color: string, label: string }) => {
    const isActive = editor.isActive('textStyle', { color })
    return (
        <button
            type="button"
            title={`Text color: ${label}`}
            onClick={() => isActive ? editor.chain().focus().unsetColor().run() : editor.chain().focus().setColor(color).run()}
            style={{
                width: 18, height: 18, borderRadius: '50%', background: color,
                border: isActive ? '2px solid #051c2c' : '2px solid transparent',
                cursor: 'pointer', outline: 'none', flexShrink: 0
            }}
        />
    )
}

const MenuBar = ({ editor, isUploading, setIsUploading }: { editor: any, isUploading: boolean, setIsUploading: (b: boolean) => void }) => {
    if (!editor) return null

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
                    const res = await fetch('/api/upload', { method: 'POST', body: formData })
                    const data = await res.json()
                    if (data.url) editor.chain().focus().setImage({ src: data.url }).run()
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

    const insertHtmlBox = () => {
        editor.chain().focus().insertContent({ type: 'htmlBox' }).run()
    }

    return (
        <div className="flex flex-wrap items-center gap-1 px-3 py-2 bg-slate-50 border-b border-slate-200">
            {/* Text Style */}
            <ToolBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Bold (Ctrl+B)"><Bold size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Italic (Ctrl+I)"><Italic size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title="Strikethrough"><Strikethrough size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive('code')} title="Inline Code"><Code size={15} /></ToolBtn>

            {/* Text Colors */}
            <Sep />
            <TextColorBtn editor={editor} color="#051c2c" label="Navy" />
            <TextColorBtn editor={editor} color="#007bff" label="Blue" />
            <TextColorBtn editor={editor} color="#16a34a" label="Green" />
            <TextColorBtn editor={editor} color="#dc2626" label="Red" />

            <Sep />

            {/* Headings */}
            <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive('heading', { level: 1 })} title="H1 — Section divider"><Heading1 size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="H2 — Sub-section (blue tint)"><Heading2 size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} title="H3 — Blue italic"><Heading3 size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()} active={editor.isActive('heading', { level: 4 })} title="H4 — Uppercase label"><Heading4 size={15} /></ToolBtn>

            <Sep />

            {/* Lists */}
            <ToolBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Bullet List"><List size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Numbered List"><ListOrdered size={15} /></ToolBtn>

            <Sep />

            {/* Block Elements */}
            <ToolBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="Blockquote (pull-quote)"><Quote size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().setHorizontalRule().run()} active={false} title="Horizontal Divider"><Minus size={15} /></ToolBtn>

            <Sep />

            {/* Media & Chart */}
            <ToolBtn onClick={addImage} active={false} title="Insert Image">
                {isUploading ? <span className="text-[10px] font-bold">...</span> : <ImageIcon size={15} />}
            </ToolBtn>
            <ToolBtn onClick={insertHtmlBox} active={false} title="Insert HTML/CSS Box">
                <BarChart2 size={15} />
            </ToolBtn>

            <Sep />

            {/* History */}
            <ToolBtn onClick={() => editor.chain().focus().undo().run()} active={false} title="Undo (Ctrl+Z)"><Undo2 size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().redo().run()} active={false} title="Redo (Ctrl+Y)"><Redo2 size={15} /></ToolBtn>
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
            TextStyle,
            Color,
            HtmlBoxExtension,
            Placeholder.configure({
                placeholder: 'Start writing your article here...',
            }),
        ],
        immediatelyRender: false,
        content: '',
        editorProps: {
            attributes: {
                class: 'article-editor-canvas focus:outline-none min-h-[500px] text-[#051c2c]',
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
            <div className="flex-1 flex flex-col bg-white border border-slate-200 shadow-sm overflow-hidden relative">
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
                        className="w-full bg-transparent border-none text-2xl sm:text-3xl font-sans font-bold text-[#051c2c] placeholder-slate-400 focus:outline-none focus:ring-0 mb-6 px-0"
                    />

                    {/* Distraction-Free TipTap Editor */}
                    <div className="tiptap-container w-full max-w-none text-[#051c2c] focus-within:outline-none min-h-[600px] flex flex-col">
                        <EditorContent editor={editor} className="flex-1" />
                    </div>
                </div>
            </div>

            {/* Sticky Metadata Sidebar (Right) */}
            <div className="w-full lg:w-80 flex flex-col gap-6 overflow-y-auto p-1 custom-scrollbar">

                {status && (
                    <div className={`p-4 text-sm font-medium ${status.type === 'success' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                        {status.message}
                    </div>
                )}

                <div className="bg-slate-50 p-6 border border-slate-200 rounded-lg space-y-5 shadow-sm">
                    <h3 className="text-[#051c2c] font-bold tracking-wide flex items-center gap-2 mb-4 border-b border-slate-200 pb-3">
                        <Sparkles size={18} className="text-[#00508F]" /> 1. Publication Details
                    </h3>

                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">Category</label>
                        <div className="flex flex-col gap-2">
                            <input
                                type="text"
                                name="category"
                                required
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full bg-white border border-slate-300 px-3 py-2 text-[#051c2c] outline-none focus:border-[#051c2c] transition-colors"
                                placeholder="e.g. Macroeconomics"
                            />
                            <button
                                type="button"
                                onClick={suggestCategory}
                                disabled={isGenerating || (!title && !editor?.getText())}
                                className="w-full py-2 bg-slate-50 text-[#00508F] hover:bg-slate-100 border border-slate-300 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isGenerating ? 'Analyzing...' : 'Auto-Suggest Category'}
                            </button>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">Executive Summary</label>
                        <textarea
                            name="executiveSummary"
                            required
                            rows={4}
                            placeholder="A concise summary..."
                            className="w-full bg-white border border-slate-300 px-3 py-2 text-[#051c2c] outline-none focus:border-[#051c2c] transition-colors resize-none"
                        />
                    </div>
                </div>

                <div className="bg-slate-50 p-6 border border-slate-200 rounded-lg space-y-5 shadow-sm">
                    <h3 className="text-[#051c2c] font-bold tracking-wide flex items-center gap-2 mb-4 border-b border-slate-200 pb-3">
                        <ImageIcon size={18} className="text-[#00508F]" /> 2. Media Attachments
                    </h3>

                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">Cover Image</label>
                        <input
                            type="file"
                            name="imageFile"
                            accept="image/*"
                            className="w-full text-slate-600 text-xs file:mr-3 file:py-1.5 file:px-3 file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-[#051c2c] hover:file:bg-slate-200 cursor-pointer"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">PDF Original</label>
                        <input
                            type="file"
                            name="pdfFile"
                            accept="application/pdf"
                            className="w-full text-slate-600 text-xs file:mr-3 file:py-1.5 file:px-3 file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-[#051c2c] hover:file:bg-slate-200 cursor-pointer"
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={isPublishing}
                    className="w-full bg-[#051c2c] hover:bg-[#00508F] disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 font-bold tracking-wide transition-all shadow-md hover:shadow-lg mt-auto"
                >
                    {isPublishing ? 'Publishing...' : 'Publish Article'}
                </button>
            </div>

            <style jsx global>{`
                .article-editor-canvas {
                    padding: 20px 4px;
                    font-size: 18px;
                    line-height: 1.8;
                    font-family: var(--font-dm-sans), var(--font-ibm-thai), sans-serif;
                    color: #1e293b;
                }
                .ProseMirror:focus { outline: none; }
                /* Match published heading styles exactly */
                .ProseMirror h1, .ProseMirror h2, .ProseMirror h3, .ProseMirror h4 {
                    font-family: var(--font-playfair), var(--font-source-serif), Georgia, serif !important;
                    letter-spacing: -0.02em;
                }
                .ProseMirror h1 {
                    font-size: 30px !important; font-weight: 900 !important; color: #051c2c !important;
                    padding-bottom: 14px !important;
                    border-bottom: 4px solid #051c2c !important;
                    margin: 56px 0 8px !important;
                    font-style: normal !important;
                }
                .ProseMirror h2 {
                    font-size: 22px !important; font-weight: 700 !important; color: #051c2c !important;
                    font-style: normal !important;
                    padding: 10px 16px !important;
                    border-left: 4px solid #007bff !important;
                    background: #f0f6ff !important;
                    border-bottom: none !important;
                    margin: 44px 0 14px !important;
                }
                .ProseMirror h3 {
                    font-size: 20px !important; font-weight: 700 !important;
                    font-style: italic !important; color: #007bff !important;
                    border: none !important; margin: 36px 0 12px !important;
                }
                .ProseMirror h4 {
                    font-size: 16px !important; font-weight: 600 !important;
                    font-style: normal !important; color: #475569 !important;
                    text-transform: uppercase !important; letter-spacing: 0.08em !important;
                    border: none !important; margin: 24px 0 8px !important;
                    font-family: var(--font-dm-sans), sans-serif !important;
                }
                .ProseMirror p {
                    font-size: 18px; line-height: 1.8; color: #1e293b;
                    margin-bottom: 20px;
                }
                .ProseMirror blockquote {
                    border-top: 2px solid #051c2c !important;
                    border-bottom: 2px solid #051c2c !important;
                    border-left: none !important;
                    border-right: none !important;
                    margin: 32px 0 !important; padding: 28px 24px !important;
                    background: transparent !important; text-align: center;
                }
                .ProseMirror blockquote p {
                    font-size: 22px !important; font-style: italic !important;
                    font-family: var(--font-playfair), Georgia, serif !important;
                    font-weight: 700 !important; color: #051c2c !important;
                    line-height: 1.5 !important; margin: 0 0 10px 0 !important;
                }
                .ProseMirror blockquote p:last-child {
                    font-size: 12px !important; font-style: normal !important; font-weight: 400 !important;
                    letter-spacing: 0.1em !important; text-transform: uppercase !important;
                    color: #475569 !important; margin: 0 !important;
                    font-family: var(--font-dm-sans), sans-serif !important;
                }
                /* Bold: dark navy by default, color dots override via inline style */
                .ProseMirror strong { font-weight: 800 !important; }
                /* Inline color from Color extension must not be overridden */
                .ProseMirror span[style*='color'] { color: inherit; }
                .ProseMirror em {
                    font-style: italic !important;
                    font-family: var(--font-playfair), var(--font-source-serif), Georgia, serif !important;
                }
                .ProseMirror ul { list-style: disc !important; padding-left: 24px !important; margin-bottom: 20px !important; }
                .ProseMirror ol { list-style: decimal !important; padding-left: 24px !important; margin-bottom: 20px !important; }
                .ProseMirror li { margin-bottom: 8px !important; font-size: 18px !important; }
                .ProseMirror hr { border: none !important; border-top: 1px solid #e2e8f0 !important; margin: 32px 0 !important; }
                /* Placeholder */
                .tiptap p.is-editor-empty:first-child::before {
                    color: #94a3b8; content: attr(data-placeholder);
                    float: left; height: 0; pointer-events: none;
                }
            `}</style>
        </form>
    )
}
