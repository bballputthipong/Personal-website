'use client'

import { useState, useEffect } from 'react'
import {
    Sparkles, Bold, Italic, Strikethrough, Code, Heading1, Heading2, Heading3, Heading4,
    List, ListOrdered, Quote, Minus, Undo2, Redo2, Image as ImageIcon, BarChart2, X, Plus, Wand2, PanelRight, Download
} from 'lucide-react'
import { createArticle, updateArticle } from '@/app/actions/article'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import { TextStyle } from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'
import { HtmlBoxExtension } from '@/components/admin/ChartBlockExtension'
import { SidebarBoxExtension } from '@/components/admin/SidebarBoxExtension'

// ─── Shared UI ────────────────────────────────────────────────────────────────
const ToolBtn = ({ onClick, active, title, children }: { onClick: () => void, active?: boolean, title: string, children: React.ReactNode }) => (
    <button type="button" onClick={onClick} title={title}
        className={`p-2 rounded transition-colors text-sm ${active ? 'bg-[#051c2c] text-white' : 'text-slate-500 hover:bg-slate-200'}`}>
        {children}
    </button>
)
const Sep = () => <div className="w-px h-6 bg-slate-300 my-auto mx-1" />
const TextColorBtn = ({ editor, color, label }: { editor: any, color: string, label: string }) => {
    const isActive = editor.isActive('textStyle', { color })
    return (
        <button type="button" title={`Text color: ${label}`}
            onClick={() => isActive ? editor.chain().focus().unsetColor().run() : editor.chain().focus().setColor(color).run()}
            style={{ width: 18, height: 18, borderRadius: '50%', background: color, border: isActive ? '2px solid #051c2c' : '2px solid transparent', cursor: 'pointer', outline: 'none', flexShrink: 0 }} />
    )
}

// ─── Toolbar ──────────────────────────────────────────────────────────────────
const MenuBar = ({ editor, isUploading, setIsUploading }: { editor: any, isUploading: boolean, setIsUploading: (b: boolean) => void }) => {
    if (!editor) return null
    const addImage = () => {
        const input = document.createElement('input'); input.type = 'file'; input.accept = 'image/*'
        input.onchange = async () => {
            if (input.files?.length) {
                const formData = new FormData(); formData.append('file', input.files[0]); formData.append('prefix', 'articles')
                setIsUploading(true)
                try { const res = await fetch('/api/upload', { method: 'POST', body: formData }); const data = await res.json(); if (data.url) editor.chain().focus().setImage({ src: data.url }).run() }
                catch (err) { console.error('Upload failed', err); alert('Image upload failed.') }
                finally { setIsUploading(false) }
            }
        }; input.click()
    }
    const insertHtmlBox = () => { editor.chain().focus().insertContent({ type: 'htmlBox' }).run() }
    const insertSidebarBox = () => { editor.chain().focus().insertContent({ type: 'sidebarBox' }).run() }

    return (
        <div className="flex flex-wrap items-center gap-1 px-3 py-2 bg-slate-50 border-b border-slate-200">
            <ToolBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Bold"><Bold size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Italic"><Italic size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title="Strike"><Strikethrough size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive('code')} title="Code"><Code size={15} /></ToolBtn>
            <Sep />
            <TextColorBtn editor={editor} color="#051c2c" label="Navy" />
            <TextColorBtn editor={editor} color="#007bff" label="Blue" />
            <TextColorBtn editor={editor} color="#16a34a" label="Green" />
            <TextColorBtn editor={editor} color="#dc2626" label="Red" />
            <Sep />
            <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive('heading', { level: 1 })} title="H1"><Heading1 size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="H2"><Heading2 size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} title="H3"><Heading3 size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()} active={editor.isActive('heading', { level: 4 })} title="H4"><Heading4 size={15} /></ToolBtn>
            <Sep />
            <ToolBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Bullet List"><List size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Ordered List"><ListOrdered size={15} /></ToolBtn>
            <Sep />
            <ToolBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="Blockquote"><Quote size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().setHorizontalRule().run()} active={false} title="Divider"><Minus size={15} /></ToolBtn>
            <Sep />
            <ToolBtn onClick={addImage} active={false} title="Insert Image">{isUploading ? <span className="text-[10px] font-bold">...</span> : <ImageIcon size={15} />}</ToolBtn>
            <ToolBtn onClick={insertHtmlBox} active={false} title="Insert HTML/CSS Box"><BarChart2 size={15} /></ToolBtn>
            <ToolBtn onClick={insertSidebarBox} active={false} title="Insert Sidebar Box"><PanelRight size={15} /></ToolBtn>
            <Sep />
            <ToolBtn onClick={() => editor.chain().focus().undo().run()} active={false} title="Undo"><Undo2 size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().redo().run()} active={false} title="Redo"><Redo2 size={15} /></ToolBtn>
        </div>
    )
}

// ─── Types ────────────────────────────────────────────────────────────────────
interface TaxCategory { id: string; name: string; sections: { id: string; name: string }[] }

// ─── Main Form ────────────────────────────────────────────────────────────────
export default function AdminArticleForm({ initialData }: { initialData?: any }) {
    const [title, setTitle] = useState(initialData?.title || '')
    const [isUploadingImage, setIsUploadingImage] = useState(false)
    const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null)
    const [isPublishing, setIsPublishing] = useState(false)

    // PDF custom fields
    const [pdfTitle, setPdfTitle] = useState(initialData?.pdfTitle || '')
    const [pdfLinkText, setPdfLinkText] = useState(initialData?.pdfLinkText || '')
    const [pdfLabel, setPdfLabel] = useState(initialData?.pdfLabel || '')

    // Media removal states
    const [removeCoverImage, setRemoveCoverImage] = useState(false)
    const [removePdf, setRemovePdf] = useState(false)
    const [removePdfCover, setRemovePdfCover] = useState(false)

    // Taxonomy state
    const [allCategories, setAllCategories] = useState<TaxCategory[]>([])
    const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>(initialData?.categories?.map((c: any) => c.categoryId) || [])
    const [selectedSectionIds, setSelectedSectionIds] = useState<string[]>(initialData?.sections?.map((s: any) => s.sectionId) || [])
    const [tags, setTags] = useState<string[]>(initialData?.tags?.map((t: any) => t.tag.name) || [])
    const [newTag, setNewTag] = useState('')
    const [isAISuggesting, setIsAISuggesting] = useState(false)

    // Fetch taxonomy on mount
    useEffect(() => {
        fetch('/api/taxonomy')
            .then(r => r.json())
            .then(data => {
                if (Array.isArray(data)) {
                    const lifeCats = ['The Bookshelf', 'The Physical', 'The Studio', 'The Culture', 'LIFE'];
                    setAllCategories(data.filter((c: any) => !lifeCats.includes(c.name)))
                }
            })
            .catch(console.error)
    }, [])

    const editor = useEditor({
        extensions: [StarterKit, Image, TextStyle, Color, HtmlBoxExtension, SidebarBoxExtension, Placeholder.configure({ placeholder: 'Start writing your article here...' })],
        immediatelyRender: false,
        content: initialData?.content || '',
        editorProps: { attributes: { class: 'article-editor-canvas focus:outline-none min-h-[500px] text-[#051c2c]' } },
    })

    // Available sections based on selected categories
    const availableSections = allCategories
        .filter(c => selectedCategoryIds.includes(c.id))
        .flatMap(c => c.sections)

    const toggleCategory = (id: string) => {
        setSelectedCategoryIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
    }
    const toggleSection = (id: string) => {
        setSelectedSectionIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
    }
    const addTag = () => {
        if (newTag.trim() && !tags.includes(newTag.trim())) {
            setTags(prev => [...prev, newTag.trim()])
            setNewTag('')
        }
    }
    const removeTag = (tag: string) => setTags(prev => prev.filter(t => t !== tag))

    // ✨ Gemini AI Auto-Suggest
    const handleAISuggest = async () => {
        setIsAISuggesting(true)
        setStatus(null)
        try {
            const res = await fetch('/api/ai/suggest-taxonomy', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, content: editor?.getText() || '' })
            })
            const data = await res.json()

            if (!res.ok) {
                setStatus({ type: 'error', message: `AI Error: ${data.error || 'Unknown error'}` })
                return
            }

            if (data.categories) {
                const matchedCatIds = allCategories
                    .filter(c => data.categories.includes(c.name))
                    .map(c => c.id)
                setSelectedCategoryIds(matchedCatIds)

                if (data.sections) {
                    const allSecs = allCategories.flatMap(c => c.sections)
                    const matchedSecIds = allSecs
                        .filter(s => data.sections.includes(s.name))
                        .map(s => s.id)
                    setSelectedSectionIds(matchedSecIds)
                }
            }
            if (data.tags) {
                setTags(data.tags)
            }
            setStatus({ type: 'success', message: 'AI suggestions applied!' })
        } catch (err: any) {
            console.error('AI suggest failed', err)
            setStatus({ type: 'error', message: `AI suggest failed: ${err.message || 'Network error'}` })
        } finally {
            setIsAISuggesting(false)
        }
    }

    async function handleSubmit(formData: FormData) {
        setIsPublishing(true); setStatus(null)
        try {
            if (!editor) throw new Error("Editor not initialized")
            formData.set('content', editor.getHTML())

            // Primary category display name
            const primaryCatName = allCategories.find(c => selectedCategoryIds.includes(c.id))?.name || 'Uncategorized'
            formData.set('category', primaryCatName)

            // Taxonomy JSON
            formData.set('categoryIds', JSON.stringify(selectedCategoryIds))
            formData.set('sectionIds', JSON.stringify(selectedSectionIds))
            formData.set('tagNames', JSON.stringify(tags))

            // Handle Cover Image
            const imageFile = formData.get('imageFile') as File | null
            if (imageFile && imageFile.name && imageFile.size > 0) {
                setStatus({ type: 'success', message: 'Uploading cover image...' })
                const uploadData = new FormData(); uploadData.append('file', imageFile); uploadData.append('prefix', 'articles')
                const res = await fetch('/api/upload', { method: 'POST', body: uploadData }); const data = await res.json()
                if (!res.ok) throw new Error(data.error || 'Cover image upload failed')
                formData.set('coverImageUrl', data.url)
            } else if (removeCoverImage) {
                formData.set('coverImageUrl', '')
            } else if (initialData?.coverImageUrl) {
                formData.set('coverImageUrl', initialData.coverImageUrl)
            }
            formData.delete('imageFile')

            // Handle PDF
            const pdfFile = formData.get('pdfFile') as File | null
            if (pdfFile && pdfFile.name && pdfFile.size > 0) {
                setStatus({ type: 'success', message: 'Uploading PDF...' })
                const uploadData = new FormData(); uploadData.append('file', pdfFile); uploadData.append('prefix', 'articles')
                const res = await fetch('/api/upload', { method: 'POST', body: uploadData }); const data = await res.json()
                if (!res.ok) throw new Error(data.error || 'PDF upload failed')
                formData.set('pdfUrl', data.url)
            } else if (removePdf) {
                formData.set('pdfUrl', '')
            } else if (initialData?.pdfUrl) {
                formData.set('pdfUrl', initialData.pdfUrl)
            }
            formData.delete('pdfFile')

            // Handle PDF custom cover image
            const pdfCoverFile = formData.get('pdfCoverFile') as File | null
            if (pdfCoverFile && pdfCoverFile.name && pdfCoverFile.size > 0) {
                setStatus({ type: 'success', message: 'Uploading PDF cover image...' })
                const uploadData = new FormData(); uploadData.append('file', pdfCoverFile); uploadData.append('prefix', 'articles')
                const res = await fetch('/api/upload', { method: 'POST', body: uploadData }); const data = await res.json()
                if (!res.ok) throw new Error(data.error || 'PDF Cover image upload failed')
                formData.set('pdfCoverImageUrl', data.url)
            } else if (removePdfCover) {
                formData.set('pdfCoverImageUrl', '')
            } else if (initialData?.pdfCoverImageUrl) {
                formData.set('pdfCoverImageUrl', initialData.pdfCoverImageUrl)
            }
            formData.delete('pdfCoverFile')

            formData.set('pdfTitle', pdfTitle)
            formData.set('pdfLinkText', pdfLinkText)
            formData.set('pdfLabel', pdfLabel)

            setStatus({ type: 'success', message: initialData ? 'Updating article...' : 'Publishing article...' })
            if (initialData) {
                await updateArticle(initialData.id, formData)
                setStatus({ type: 'success', message: 'Article updated successfully!' })
            } else {
                await createArticle(formData)
                setStatus({ type: 'success', message: 'Article published successfully!' })
                setTitle(''); setPdfTitle(''); setPdfLinkText(''); editor.commands.setContent(''); setSelectedCategoryIds([]); setSelectedSectionIds([]); setTags([])
            }
        } catch (error: any) {
            setStatus({ type: 'error', message: error.message || 'Failed to publish article.' })
        } finally { setIsPublishing(false) }
    }

    return (
        <form action={handleSubmit} className="flex flex-col lg:flex-row gap-8 max-w-7xl mx-auto h-[calc(100vh-140px)]">

            {/* Main Writing Canvas */}
            <div className="flex-1 flex flex-col bg-white border border-slate-200 shadow-sm overflow-hidden relative">
                <MenuBar editor={editor} isUploading={isUploadingImage} setIsUploading={setIsUploadingImage} />
                <div className="flex-1 overflow-y-auto p-8 sm:p-12 pb-32 custom-scrollbar">
                    <input type="text" name="title" required placeholder="Article Title..."
                        value={title} onChange={(e) => setTitle(e.target.value)}
                        className="w-full bg-transparent border-none text-2xl sm:text-3xl font-sans font-bold text-[#051c2c] placeholder-slate-400 focus:outline-none focus:ring-0 mb-6 px-0" />
                    <div className="tiptap-container w-full max-w-none text-[#051c2c] focus-within:outline-none min-h-[600px] flex flex-col">
                        <EditorContent editor={editor} className="flex-1" />
                    </div>
                </div>
            </div>

            {/* Sidebar */}
            <div className="w-full lg:w-96 flex flex-col gap-6 overflow-y-auto p-1 custom-scrollbar">

                {status && (
                    <div className={`p-4 text-sm font-medium ${status.type === 'success' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
                        {status.message}
                    </div>
                )}

                {/* ✨ AI Auto-Suggest */}
                <button type="button" onClick={handleAISuggest}
                    disabled={isAISuggesting || (!title && !editor?.getText())}
                    className="w-full py-3 bg-gradient-to-r from-[#007bff] to-[#0a4f87] hover:from-[#0a4f87] hover:to-[#051c2c] text-white font-bold tracking-wide transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md hover:shadow-lg">
                    <Wand2 size={18} />
                    {isAISuggesting ? 'Analyzing with Gemini AI...' : '✨ Auto-Suggest Category & Tags'}
                </button>

                {/* 1. Categories */}
                <div className="bg-slate-50 p-5 border border-slate-200 rounded-lg shadow-sm">
                    <h3 className="text-[#051c2c] font-bold text-sm tracking-wide mb-3 border-b border-slate-200 pb-2">CATEGORIES</h3>
                    <div className="flex flex-wrap gap-2">
                        {allCategories.map(cat => (
                            <button key={cat.id} type="button" onClick={() => toggleCategory(cat.id)}
                                className={`px-3 py-1.5 text-xs font-semibold tracking-wide uppercase border transition-all ${selectedCategoryIds.includes(cat.id)
                                    ? 'bg-[#051c2c] text-white border-[#051c2c]'
                                    : 'bg-white text-slate-600 border-slate-200 hover:border-[#00508F] hover:text-[#00508F]'}`}>
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* 2. Sections */}
                {availableSections.length > 0 && (
                    <div className="bg-slate-50 p-5 border border-slate-200 rounded-lg shadow-sm">
                        <h3 className="text-[#051c2c] font-bold text-sm tracking-wide mb-3 border-b border-slate-200 pb-2">SECTIONS</h3>
                        <div className="flex flex-wrap gap-2">
                            {availableSections.map(sec => (
                                <button key={sec.id} type="button" onClick={() => toggleSection(sec.id)}
                                    className={`px-3 py-1.5 text-xs font-medium border transition-all ${selectedSectionIds.includes(sec.id)
                                        ? 'bg-[#007bff] text-white border-[#007bff]'
                                        : 'bg-white text-slate-500 border-slate-200 hover:border-[#007bff] hover:text-[#007bff]'}`}>
                                    {sec.name}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* 3. Tags */}
                <div className="bg-slate-50 p-5 border border-slate-200 rounded-lg shadow-sm">
                    <h3 className="text-[#051c2c] font-bold text-sm tracking-wide mb-3 border-b border-slate-200 pb-2">TAGS</h3>
                    <div className="flex flex-wrap gap-2 mb-3">
                        {tags.map(tag => (
                            <span key={tag} className="px-3 py-1 bg-[#f0f6ff] text-[#007bff] text-xs font-semibold border border-[#007bff]/20 flex items-center gap-1.5">
                                #{tag}
                                <button type="button" onClick={() => removeTag(tag)} className="hover:text-red-500 transition-colors"><X size={12} /></button>
                            </span>
                        ))}
                    </div>
                    <div className="flex gap-2">
                        <input type="text" value={newTag} onChange={(e) => setNewTag(e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
                            placeholder="Add tag..." className="flex-1 bg-white border border-slate-300 px-3 py-2 text-sm text-[#051c2c] outline-none focus:border-[#051c2c] transition-colors" />
                        <button type="button" onClick={addTag} className="px-3 py-2 bg-white border border-slate-300 text-slate-600 hover:text-[#051c2c] hover:border-[#051c2c] transition-colors">
                            <Plus size={16} />
                        </button>
                    </div>
                </div>

                {/* 4. Executive Summary */}
                <div className="bg-slate-50 p-5 border border-slate-200 rounded-lg shadow-sm">
                    <h3 className="text-[#051c2c] font-bold text-sm tracking-wide mb-3 border-b border-slate-200 pb-2 flex items-center gap-2">
                        <Sparkles size={16} className="text-[#00508F]" /> PUBLICATION DETAILS
                    </h3>
                    <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">Subheadline</label>
                    <textarea name="executiveSummary" required rows={4} placeholder="A compelling one-liner or subheadline..." defaultValue={initialData?.executiveSummary}
                        className="w-full bg-white border border-slate-300 px-3 py-2 text-[#051c2c] outline-none focus:border-[#051c2c] transition-colors resize-none" />
                </div>

                {/* 5. Media */}
                <div className="bg-slate-50 p-5 border border-slate-200 rounded-lg shadow-sm">
                    <h3 className="text-[#051c2c] font-bold text-sm tracking-wide mb-3 border-b border-slate-200 pb-2 flex items-center gap-2">
                        <ImageIcon size={16} className="text-[#00508F]" /> MEDIA
                    </h3>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">Cover Image (Article)</label>
                            <input type="file" name="imageFile" accept="image/*"
                                className="w-full text-slate-600 text-xs file:mr-3 file:py-1.5 file:px-3 file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-[#051c2c] hover:file:bg-slate-200 cursor-pointer" />
                            {initialData?.coverImageUrl && (
                                <div className="mt-2 flex items-center gap-2">
                                    <div className="w-10 h-10 bg-slate-200 rounded overflow-hidden">
                                        <img src={initialData.coverImageUrl} className="w-full h-full object-cover" />
                                    </div>
                                    <label className="text-xs text-slate-600 flex items-center gap-1.5">
                                        <input type="checkbox" checked={removeCoverImage} onChange={e => setRemoveCoverImage(e.target.checked)} />
                                        Remove current image
                                    </label>
                                </div>
                            )}
                        </div>
                        <div className="border-t border-slate-200 pt-3">
                            <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">PDF Original</label>
                            <input type="file" name="pdfFile" accept="application/pdf"
                                className="w-full text-slate-600 text-xs file:mr-3 file:py-1.5 file:px-3 file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-[#051c2c] hover:file:bg-slate-200 cursor-pointer mb-2" />
                            {initialData?.pdfUrl && (
                                <div className="mt-1 flex items-center justify-between mb-3">
                                    <a href={initialData.pdfUrl} target="_blank" className="text-xs text-[#007bff] hover:underline flex items-center gap-1"><Download size={12}/> View current PDF</a>
                                    <label className="text-xs text-red-500 flex items-center gap-1.5">
                                        <input type="checkbox" checked={removePdf} onChange={e => setRemovePdf(e.target.checked)} />
                                        Remove PDF
                                    </label>
                                </div>
                            )}
                            
                            <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider mt-3">PDF Box Label</label>
                            <input type="text" value={pdfLabel} onChange={e => setPdfLabel(e.target.value)} placeholder="e.g. ATTACHED MEDIA"
                                className="w-full bg-white border border-slate-300 px-3 py-2 text-sm text-[#051c2c] outline-none focus:border-[#051c2c] transition-colors mb-2" />
                            
                            <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">PDF Box Title</label>
                            <input type="text" value={pdfTitle} onChange={e => setPdfTitle(e.target.value)} placeholder="e.g. Shopping in the age of AI"
                                className="w-full bg-white border border-slate-300 px-3 py-2 text-sm text-[#051c2c] outline-none focus:border-[#051c2c] transition-colors mb-2" />
                                
                            <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">PDF Box Link Text</label>
                            <input type="text" value={pdfLinkText} onChange={e => setPdfLinkText(e.target.value)} placeholder="e.g. Full Report (32 pages)"
                                className="w-full bg-white border border-slate-300 px-3 py-2 text-sm text-[#051c2c] outline-none focus:border-[#051c2c] transition-colors mb-2" />

                            <label className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider mt-3">PDF Cover Image</label>
                            <input type="file" name="pdfCoverFile" accept="image/*"
                                className="w-full text-slate-600 text-xs file:mr-3 file:py-1.5 file:px-3 file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-[#051c2c] hover:file:bg-slate-200 cursor-pointer" />
                            {initialData?.pdfCoverImageUrl && (
                                <div className="mt-2 flex items-center gap-2">
                                    <div className="w-10 h-10 bg-slate-200 rounded overflow-hidden">
                                        <img src={initialData.pdfCoverImageUrl} className="w-full h-full object-cover" />
                                    </div>
                                    <label className="text-xs text-slate-600 flex items-center gap-1.5">
                                        <input type="checkbox" checked={removePdfCover} onChange={e => setRemovePdfCover(e.target.checked)} />
                                        Remove current PDF cover
                                    </label>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <button type="submit" disabled={isPublishing}
                    className="w-full bg-[#051c2c] hover:bg-[#00508F] disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 font-bold tracking-wide transition-all shadow-md hover:shadow-lg mt-auto">
                    {isPublishing ? (initialData ? 'Updating...' : 'Publishing...') : (initialData ? 'Update Article' : 'Publish Article')}
                </button>
            </div>

            <style jsx global>{`
                .article-editor-canvas { padding: 20px 4px; font-size: 18px; line-height: 1.8; font-family: var(--font-dm-sans), var(--font-ibm-thai), sans-serif; color: #1e293b; }
                .ProseMirror:focus { outline: none; }
                .ProseMirror h1, .ProseMirror h2, .ProseMirror h3, .ProseMirror h4 { font-family: var(--font-playfair), var(--font-source-serif), Georgia, serif !important; letter-spacing: -0.02em; }
                .ProseMirror h1 { font-size: 30px !important; font-weight: 900 !important; color: #051c2c !important; padding-bottom: 14px !important; border-bottom: 4px solid #051c2c !important; margin: 56px 0 8px !important; font-style: normal !important; }
                .ProseMirror h2 { font-size: 22px !important; font-weight: 700 !important; color: #051c2c !important; font-style: normal !important; padding: 10px 16px !important; border-left: 4px solid #007bff !important; background: #f0f6ff !important; border-bottom: none !important; margin: 44px 0 14px !important; }
                .ProseMirror h3 { font-size: 20px !important; font-weight: 700 !important; font-style: italic !important; color: #007bff !important; border: none !important; margin: 36px 0 12px !important; }
                .ProseMirror h4 { font-size: 16px !important; font-weight: 600 !important; font-style: normal !important; color: #475569 !important; text-transform: uppercase !important; letter-spacing: 0.08em !important; border: none !important; margin: 24px 0 8px !important; font-family: var(--font-dm-sans), sans-serif !important; }
                .ProseMirror p { font-size: 18px; line-height: 1.8; color: #1e293b; margin-bottom: 20px; }
                .ProseMirror blockquote { border-top: 2px solid #051c2c !important; border-bottom: 2px solid #051c2c !important; border-left: none !important; border-right: none !important; margin: 32px 0 !important; padding: 28px 24px !important; background: transparent !important; text-align: center; }
                .ProseMirror blockquote p { font-size: 22px !important; font-style: italic !important; font-family: var(--font-playfair), Georgia, serif !important; font-weight: 700 !important; color: #051c2c !important; line-height: 1.5 !important; margin: 0 0 10px 0 !important; }
                .ProseMirror blockquote p:last-child { font-size: 12px !important; font-style: normal !important; font-weight: 400 !important; letter-spacing: 0.1em !important; text-transform: uppercase !important; color: #475569 !important; margin: 0 !important; font-family: var(--font-dm-sans), sans-serif !important; }
                .ProseMirror strong { font-weight: 800 !important; }
                .ProseMirror span[style*='color'] { color: inherit; }
                .ProseMirror em { font-style: italic !important; font-family: var(--font-playfair), var(--font-source-serif), Georgia, serif !important; }
                .ProseMirror ul { list-style: disc !important; padding-left: 24px !important; margin-bottom: 20px !important; }
                .ProseMirror ol { list-style: decimal !important; padding-left: 24px !important; margin-bottom: 20px !important; }
                .ProseMirror li { margin-bottom: 8px !important; font-size: 18px !important; }
                .ProseMirror hr { border: none !important; border-top: 1px solid #e2e8f0 !important; margin: 32px 0 !important; }
                .tiptap p.is-editor-empty:first-child::before { color: #94a3b8; content: attr(data-placeholder); float: left; height: 0; pointer-events: none; }
            `}</style>
        </form>
    )
}
