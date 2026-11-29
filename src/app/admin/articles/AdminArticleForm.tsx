'use client'

import { useState, useEffect, useRef, type FormEvent } from 'react'
import {
    Sparkles, Bold, Italic, Strikethrough, Code, Heading2, Heading3, Heading4,
    List, ListOrdered, Quote, Minus, Undo2, Redo2, Image as ImageIcon, BarChart2, X, Plus, Eye, PanelRight, Download
} from 'lucide-react'
import { createArticle, updateArticle } from '@/app/actions/article'
import { useEditor, EditorContent, useEditorState } from '@tiptap/react'
import { Extension, type Editor, type JSONContent } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import { TextStyle } from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'
import { HtmlBoxExtension } from '@/components/admin/ChartBlockExtension'
import { CropImageInput } from '@/components/admin/CropImageInput'
import { SidebarBoxExtension } from '@/components/admin/SidebarBoxExtension'
import { articleAuthorLimit, defaultArticleAuthor, readArticleAuthors, type ArticleAuthor } from '@/lib/article-authors'
import ArticleView, { type ArticleViewData } from '@/components/article/ArticleView'
import { LegacyChartExtension } from '@/components/admin/LegacyChartExtension'
import { useRouter } from 'next/navigation'

// ─── Shared UI ────────────────────────────────────────────────────────────────
const ToolBtn = ({ onClick, active, title, children }: { onClick: () => void, active?: boolean, title: string, children: React.ReactNode }) => (
    <button type="button" onClick={onClick} title={title} aria-label={title} aria-pressed={active}
        className={`p-2 rounded transition-colors text-sm ${active ? 'bg-[#051c2c] text-white' : 'text-slate-500 hover:bg-slate-200'}`}>
        {children}
    </button>
)
const Sep = () => <div className="w-px h-6 bg-slate-300 my-auto mx-1" />
const HeadingAnchors = Extension.create({
    name: 'headingAnchors',
    addGlobalAttributes() { return [{ types: ['heading'], attributes: { id: { default: null } } }] },
})
const TextColorBtn = ({ editor, color, label }: { editor: Editor, color: string, label: string }) => {
    const isActive = editor.isActive('textStyle', { color })
    return (
        <button type="button" title={`Text color: ${label}`} aria-label={`Text color: ${label}`} aria-pressed={isActive}
            onClick={() => isActive ? editor.chain().focus().unsetColor().run() : editor.chain().focus().setColor(color).run()}
            style={{ width: 18, height: 18, borderRadius: '50%', background: color, border: isActive ? '2px solid #051c2c' : '2px solid transparent', cursor: 'pointer', flexShrink: 0 }} />
    )
}

// ─── Toolbar ──────────────────────────────────────────────────────────────────
const MenuBar = ({ editor, isUploading, setIsUploading, onUploadError }: {
    editor: Editor | null; isUploading: boolean; setIsUploading: (uploading: boolean) => void; onUploadError: (message: string) => void
}) => {
    const inlineImageInput = useRef<HTMLInputElement>(null)
    useEditorState({ editor, selector: ({ transactionNumber }) => transactionNumber })
    if (!editor) return null
    const insertBlock = (content: JSONContent) => editor.chain().focus().insertContentAt(editor.state.selection.to, content).run()
    async function addImage(file: File) {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('prefix', 'articles')
        setIsUploading(true)
        try {
            const response = await fetch('/api/upload', { method: 'POST', body: formData })
            const result = await response.json()
            if (!response.ok || !result.url) throw new Error(result.error || 'Image upload failed.')
            insertBlock({ type: 'image', attrs: { src: result.url } })
        } catch (error) { onUploadError(error instanceof Error ? error.message : 'Image upload failed.') }
        finally { setIsUploading(false) }
    }
    return (
        <div className="flex flex-wrap items-center gap-1 px-3 py-2 bg-slate-50 border-b border-slate-200" role="group" aria-label="Article formatting">
            <ToolBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Bold"><Bold size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Italic"><Italic size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title="Strike"><Strikethrough size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive('code')} title="Code"><Code size={15} /></ToolBtn>
            <Sep />
            <TextColorBtn editor={editor} color="#051c2c" label="Navy" />
            <TextColorBtn editor={editor} color="#005579" label="Blue" />
            <TextColorBtn editor={editor} color="#166534" label="Green" />
            <TextColorBtn editor={editor} color="#a61e27" label="Red" />
            <Sep />
            <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="Heading 2 · Main section"><Heading2 size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} title="Heading 3 · Subsection"><Heading3 size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()} active={editor.isActive('heading', { level: 4 })} title="Heading 4 · Detail"><Heading4 size={15} /></ToolBtn>
            <Sep />
            <ToolBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Bullet List"><List size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Ordered List"><ListOrdered size={15} /></ToolBtn>
            <Sep />
            <ToolBtn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="Blockquote"><Quote size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().setHorizontalRule().run()} active={false} title="Divider"><Minus size={15} /></ToolBtn>
            <Sep />
            <CropImageInput inputRef={inlineImageInput} hidden onPick={([file]) => void addImage(file)} />
            <ToolBtn onClick={() => { if (!isUploading) inlineImageInput.current?.click() }} active={false} title="Insert Image">{isUploading ? <span className="text-[10px] font-bold">...</span> : <ImageIcon size={15} />}</ToolBtn>
            <ToolBtn onClick={() => insertBlock({ type: 'htmlBox' })} active={false} title="Insert HTML/CSS Box"><BarChart2 size={15} /></ToolBtn>
            <ToolBtn onClick={() => insertBlock({ type: 'sidebarBox' })} active={false} title="Insert Sidebar Box"><PanelRight size={15} /></ToolBtn>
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
    const [authors, setAuthors] = useState(() => {
        const saved = readArticleAuthors(initialData?.authors)
        const initialAuthors = saved.length ? saved : tags.includes('Editorial sample') ? [] : [defaultArticleAuthor]
        return initialAuthors.map((author, id) => ({ ...author, id }))
    })
    const nextAuthorId = useRef(authors.length)

    function editAuthor(id: number, field: keyof ArticleAuthor, value: string) {
        setAuthors((current) => current.map((author) => author.id === id ? { ...author, [field]: value } : author))
    }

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

    const bodyEdited = useRef(false)
    const editor = useEditor({
        extensions: [StarterKit.configure({ link: { openOnClick: false } }), HeadingAnchors, Image, TextStyle, Color, HtmlBoxExtension, SidebarBoxExtension, LegacyChartExtension, Placeholder.configure({ placeholder: 'Start writing your article here...' })],
        immediatelyRender: false,
        content: initialData?.content || '',
        onUpdate: () => { bodyEdited.current = true },
        editorProps: { attributes: { class: 'insight-prose cms-editor-body', 'aria-label': 'Article body', role: 'textbox', 'aria-multiline': 'true' } },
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

    const router = useRouter()
    const form = useRef<HTMLFormElement>(null)
    const dialog = useRef<HTMLDialogElement>(null)
    const previewFiles = useRef<string[]>([])
    const [preview, setPreview] = useState<ArticleViewData | null>(null)
    const [pdfCoverLayout, setPdfCoverLayout] = useState(initialData?.pdfCoverLayout || 'auto')

    useEffect(() => {
        const files = previewFiles.current
        return () => files.forEach((url) => URL.revokeObjectURL(url))
    }, [])

    const primaryCategory = allCategories.find(({ id }) => id === selectedCategoryIds[0])?.name || (allCategories.length ? 'Uncategorized' : initialData?.category || 'Uncategorized')
    const selectedSections = allCategories.length ? selectedSectionIds.filter((id) => availableSections.some((section) => section.id === id)) : selectedSectionIds

    function clearPreview() {
        previewFiles.current.splice(0).forEach((url) => URL.revokeObjectURL(url))
        setPreview(null)
    }

    function closePreview() {
        dialog.current?.close()
        clearPreview()
    }

    function openPreview() {
        if (!form.current || !editor) return
        const data = new FormData(form.current)
        const image = (field: string, current?: string, removed = false) => {
            const file = data.get(field)
            if (file instanceof File && file.size) {
                const url = URL.createObjectURL(file)
                previewFiles.current.push(url)
                return url
            }
            return removed ? undefined : current
        }
        setPreview({
            title: title.trim() || 'Untitled article',
            category: primaryCategory,
            executiveSummary: String(data.get('executiveSummary') || ''),
            authors,
            content: bodyEdited.current ? editor.getHTML() : initialData?.content || editor.getHTML(),
            publishedDate: initialData?.publishedDate || new Date(),
            coverImageUrl: image('imageFile', initialData?.coverImageUrl, removeCoverImage),
            pdfUrl: image('pdfFile', initialData?.pdfUrl, removePdf),
            pdfCoverImageUrl: image('pdfCoverFile', initialData?.pdfCoverImageUrl, removePdfCover),
            pdfLabel, pdfTitle, pdfLinkText, pdfCoverLayout,
        })
        dialog.current?.showModal()
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (isPublishing || isUploadingImage) return
        const formData = new FormData(event.currentTarget)
        setIsPublishing(true); setStatus(null)
        try {
            if (!editor) throw new Error("Editor not initialized")
            formData.set('content', bodyEdited.current ? editor.getHTML() : initialData?.content || editor.getHTML())

            if (editor.isEmpty && (bodyEdited.current || !initialData?.content)) throw new Error('Add some article content before publishing.')
            formData.set('category', primaryCategory)
            formData.set('authors', JSON.stringify(authors.map(({ name, href }) => ({ name, href }))))

            // Taxonomy JSON
            formData.set('categoryIds', JSON.stringify(selectedCategoryIds))
            formData.set('sectionIds', JSON.stringify(selectedSections))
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
            formData.set('pdfCoverLayout', pdfCoverLayout)

            setStatus({ type: 'success', message: initialData ? 'Updating article...' : 'Publishing article...' })
            if (initialData) {
                await updateArticle(initialData.id, formData)
                setStatus({ type: 'success', message: 'Article updated successfully!' })
                router.refresh()
            } else {
                await createArticle(formData)
                setStatus({ type: 'success', message: 'Article published successfully!' })
                router.push('/admin/articles')
            }
        } catch (error: any) {
            setStatus({ type: 'error', message: error.message || 'Failed to publish article.' })
        } finally { setIsPublishing(false) }
    }

    return (
        <form ref={form} onSubmit={handleSubmit} className="cms-article-form">
            <div className="cms-article-actions">
                <span>Article editor</span>
                <div>
                    <button type="button" className="button cms-secondary" disabled={!editor || isPublishing} onClick={openPreview}><Eye size={17} /> Preview article</button>
                    <button type="submit" disabled={!editor || isPublishing || isUploadingImage} className="button button-dark">{isPublishing ? 'Saving…' : initialData ? 'Save changes' : 'Publish article'}</button>
                </div>
                {status && <p role={status.type === 'error' ? 'alert' : 'status'} data-error={status.type === 'error'}>{status.message}</p>}
            </div>
            <dialog ref={dialog} className="cms-article-preview" aria-label="Article preview" onClose={() => { if (!dialog.current?.open) clearPreview() }}>
                <div className="cms-preview-header"><strong>Article preview</strong><button type="button" className="button cms-secondary" onClick={closePreview} autoFocus>Back to editor <X size={16} /></button></div>
                {preview && <ArticleView article={preview} sample={tags.includes('Editorial sample')} />}
            </dialog>
            <div className="cms-article-columns">

            {/* Main Writing Canvas */}
            <div className="cms-writing-surface">
                <MenuBar editor={editor} isUploading={isUploadingImage} setIsUploading={setIsUploadingImage}
                    onUploadError={(message) => setStatus({ type: 'error', message })} />
                <div className="cms-writing-body">
                    <label className="cms-article-title">Article title<textarea name="title" rows={2} required placeholder="Article title…"
                        value={title} onChange={(event) => setTitle(event.target.value.replace(/[\r\n]+/g, ' '))}
                        onKeyDown={(event) => { if (event.key === 'Enter') event.preventDefault() }} className="cms-article-title-input" /></label>
                    <p className="cms-writing-hint">Use Heading 2 for the sections in the article timeline. Use Heading 3 and Heading 4 for nested topics.</p>
                    <div className="cms-editor-surface">
                        <EditorContent editor={editor} className="flex-1" />
                    </div>
                </div>
            </div>

            {/* Sidebar */}
            <div className="cms-article-details">

                {/* 1. Categories */}
                <div className="cms-article-panel">
                    <h3 className="text-[#051c2c] font-bold text-sm tracking-wide mb-3 border-b border-slate-200 pb-2">Categories</h3><p className="cms-field-hint">The first selected category is shown on the article.</p>
                    <div className="flex flex-wrap gap-2">
                        {allCategories.map(cat => (
                            <button key={cat.id} type="button" aria-pressed={selectedCategoryIds.includes(cat.id)} onClick={() => toggleCategory(cat.id)}
                                className={`px-3 py-1.5 text-xs font-semibold tracking-wide uppercase border transition-all ${selectedCategoryIds.includes(cat.id)
                                    ? 'bg-[#051c2c] text-white border-[#051c2c]'
                                    : 'bg-white text-slate-600 border-slate-200 hover:border-[#00508F] hover:text-[#00508F]'}`}>
                                {cat.name}{selectedCategoryIds[0] === cat.id && <span className="sr-only"> (primary)</span>}
                            </button>
                        ))}
                    </div>
                </div>

                {/* 2. Sections */}
                {availableSections.length > 0 && (
                    <div className="cms-article-panel">
                        <h3 className="text-[#051c2c] font-bold text-sm tracking-wide mb-3 border-b border-slate-200 pb-2">SECTIONS</h3>
                        <div className="flex flex-wrap gap-2">
                            {availableSections.map(sec => (
                                <button key={sec.id} type="button" aria-pressed={selectedSectionIds.includes(sec.id)} onClick={() => toggleSection(sec.id)}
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
                <div className="cms-article-panel">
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
                <div className="cms-article-panel">
                    <h3 className="text-[#051c2c] font-bold text-sm tracking-wide mb-3 border-b border-slate-200 pb-2 flex items-center gap-2">
                        <Sparkles size={16} className="text-[#00508F]" /> PUBLICATION DETAILS
                    </h3>
                    <label htmlFor="article-summary" className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">Subheadline</label>
                    <textarea id="article-summary" name="executiveSummary" required rows={4} placeholder="A compelling one-liner or subheadline..." defaultValue={initialData?.executiveSummary}
                        className="w-full bg-white border border-slate-300 px-3 py-2 text-[#051c2c] outline-none focus:border-[#051c2c] transition-colors resize-none" />
                </div>

                <section className="cms-article-panel cms-article-authors" aria-labelledby="article-authors-title">
                    <h3 id="article-authors-title">Authors</h3>
                    <p className="cms-field-hint">Names appear in this order on the article. A profile link is optional. Leaving the list empty uses the default site author.</p>
                    <div className="cms-author-list">
                        {authors.map(({ id, name, href }, index) => <fieldset className="cms-author-row" key={id}>
                            <legend>Author {index + 1}</legend>
                            <label>Name<input value={name} onChange={(event) => editAuthor(id, 'name', event.target.value)} maxLength={120} /></label>
                            <label>Profile link (optional)<input value={href} onChange={(event) => editAuthor(id, 'href', event.target.value)} maxLength={2048} placeholder="https://… or /about" /></label>
                            <button type="button" className="cms-author-remove text-link" onClick={() => setAuthors((current) => current.filter((author) => author.id !== id))} aria-label={`Remove author ${index + 1}`}>Remove</button>
                        </fieldset>)}
                    </div>
                    <button type="button" className="button cms-secondary" disabled={authors.length >= articleAuthorLimit} onClick={() => {
                        const id = nextAuthorId.current++
                        setAuthors((current) => [...current, { id, name: '', href: '' }])
                    }}><Plus size={16} aria-hidden="true" /> Add author</button>
                </section>

                {/* 5. Media */}
                <div className="cms-article-panel">
                    <h3 className="text-[#051c2c] font-bold text-sm tracking-wide mb-3 border-b border-slate-200 pb-2 flex items-center gap-2">
                        <ImageIcon size={16} className="text-[#00508F]" /> MEDIA
                    </h3>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="imageFile" className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">Cover Image (Article)</label>
                            <CropImageInput id="imageFile" name="imageFile"
                                className="w-full text-slate-600 text-xs file:mr-3 file:py-1.5 file:px-3 file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-[#051c2c] hover:file:bg-slate-200 cursor-pointer" />
                            {initialData?.coverImageUrl && (
                                <div className="mt-2 flex items-center gap-2">
                                    <div className="w-16 h-16 bg-slate-100 overflow-hidden">
                                        <img src={initialData.coverImageUrl} alt="" className="w-full h-full object-contain" />
                                    </div>
                                    <label className="text-xs text-slate-600 flex items-center gap-1.5">
                                        <input type="checkbox" checked={removeCoverImage} onChange={e => setRemoveCoverImage(e.target.checked)} />
                                        Remove current image
                                    </label>
                                </div>
                            )}
                        </div>
                        <div className="border-t border-slate-200 pt-3">
                            <label htmlFor="pdfFile" className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider">PDF Original</label>
                            <input id="pdfFile" type="file" name="pdfFile" accept="application/pdf"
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

                            <label htmlFor="pdfCoverFile" className="block text-xs font-medium text-slate-500 mb-1.5 uppercase tracking-wider mt-3">PDF Cover Image</label>
                            <label className="cms-pdf-layout">Cover layout
                                <select name="pdfCoverLayout" value={pdfCoverLayout} onChange={(event) => setPdfCoverLayout(event.target.value)}>
                                    <option value="auto">Automatic from image</option>
                                    <option value="portrait">A4 portrait</option>
                                    <option value="landscape">Landscape</option>
                                </select>
                            </label>
                            <CropImageInput id="pdfCoverFile" name="pdfCoverFile"
                                className="w-full text-slate-600 text-xs file:mr-3 file:py-1.5 file:px-3 file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-[#051c2c] hover:file:bg-slate-200 cursor-pointer" />
                            {initialData?.pdfCoverImageUrl && (
                                <div className="mt-2 flex items-center gap-2">
                                    <div className="w-16 h-16 bg-slate-100 overflow-hidden">
                                        <img src={initialData.pdfCoverImageUrl} alt="" className="w-full h-full object-contain" />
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

            </div>
            </div>
        </form>
    )
}
