'use client'

import { useState, useTransition, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import ImageExt from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import { TextStyle } from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'
import { HtmlBoxExtension } from '@/components/admin/ChartBlockExtension'
import {
    Briefcase, GraduationCap, Trophy, Trash2,
    ArrowUp, ArrowDown, Plus, Bold, Italic, Strikethrough, Code,
    Heading1, Heading2, Heading3, Heading4,
    List, ListOrdered, Quote, Minus,
    Undo2, Redo2, Image as ImageIcon, BarChart2,
    ChevronDown, ChevronUp, Save, FileText, Edit3, X, Building
} from 'lucide-react'
import {
    createCareerEntry, deleteCareerEntry, reorderCareerEntry, updateCareerEntry, updateCareerEntriesOrder,
    createAchievement, deleteAchievement, updateAchievement, updateResumeUrl, updateBio
} from '@/app/actions/about'
import { extractYearForSort } from '@/lib/sortExperience'

function BioEditor({ initialBio }: { initialBio: string }) {
    const [bio, setBio] = useState(initialBio)
    const [isSaving, setIsSaving] = useState(false)
    const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')

    const handleSave = async () => {
        setIsSaving(true)
        setStatus('idle')
        try {
            await updateBio(bio)
            setStatus('success')
            setTimeout(() => setStatus('idle'), 3000)
        } catch {
            setStatus('error')
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <section className="mb-10 bg-white p-6 border border-slate-200 shadow-sm rounded-lg relative overflow-hidden">
            <div className="absolute top-0 left-0 bottom-0 w-1 bg-emerald-500" />
            <h2 className="text-xl font-bold text-[#051c2c] flex items-center gap-2 mb-2">
                <Edit3 size={20} className="text-emerald-500" /> Personal Bio
            </h2>
            <p className="text-sm text-slate-500 mb-4">This text appears at the top of your About page. It supports plain text or simple formatting if you use line breaks.</p>
            <textarea 
                value={bio}
                onChange={e => setBio(e.target.value)}
                className="w-full min-h-[160px] p-4 bg-slate-50 border border-slate-200 focus:border-emerald-500 outline-none rounded-lg text-slate-700 leading-relaxed font-serif italic text-lg mb-4"
                placeholder="Write your professional bio here..."
            />
            <div className="flex items-center justify-between">
                <button 
                    onClick={handleSave} 
                    disabled={isSaving}
                    className="bg-[#051c2c] hover:bg-emerald-600 text-white px-6 py-2.5 font-bold tracking-wide transition-all disabled:opacity-50 flex items-center gap-2"
                >
                    <Save size={16} /> {isSaving ? 'Saving...' : 'Save Bio'}
                </button>
                {status === 'success' && <p className="text-emerald-600 text-xs font-bold animate-pulse">Bio saved successfully!</p>}
                {status === 'error' && <p className="text-red-500 text-xs font-bold">Failed to save bio.</p>}
            </div>
        </section>
    )
}

function ResumeUploader({ initialUrl }: { initialUrl: string }) {
    const [isUploading, setIsUploading] = useState(false)
    const [url, setUrl] = useState(initialUrl)
    const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0]) return
        setIsUploading(true)
        setStatus('idle')
        const file = e.target.files[0]
        const fd = new FormData()
        fd.append('file', file)
        try {
            const res = await fetch('/api/upload', { method: 'POST', body: fd })
            const data = await res.json()
            if (data.url) {
                await updateResumeUrl(data.url)
                setUrl(data.url)
                setStatus('success')
            } else {
                setStatus('error')
            }
        } catch {
            setStatus('error')
        } finally {
            setIsUploading(false)
        }
    }

    return (
        <section className="mb-10 bg-white p-6 border border-slate-200 shadow-sm rounded-lg relative overflow-hidden">
            <div className="absolute top-0 left-0 bottom-0 w-1 bg-[#007bff]" />
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="text-xl font-bold text-[#051c2c] flex items-center gap-2 mb-2">
                        <FileText size={20} className="text-[#007bff]" /> Manage Resume
                    </h2>
                    <p className="text-sm text-slate-500 mb-4">Upload a new PDF to update your public resume link.</p>
                    <div className="flex items-center gap-4">
                        <label className="cursor-pointer bg-[#007bff] hover:bg-[#0056b3] text-white font-medium px-4 py-2 rounded transition-colors text-sm flex items-center gap-2">
                            {isUploading ? 'Uploading...' : 'Upload New Resume'}
                            <input type="file" accept="application/pdf" className="hidden" onChange={handleUpload} disabled={isUploading} />
                        </label>
                        {url && (
                            <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm text-[#007bff] hover:underline font-medium">
                                View Current Resume
                            </a>
                        )}
                    </div>
                    {status === 'success' && <p className="text-green-600 text-xs font-bold mt-3">Resume updated successfully!</p>}
                    {status === 'error' && <p className="text-red-500 text-xs font-bold mt-3">Failed to upload resume.</p>}
                </div>
            </div>
        </section>
    )
}

// ─── Shared Toolbar Components (same as Article editor) ────────────────────────

// ... existing code ...
// Assuming the rest of the toolbar code is unmodified here, skipping directly to main component logic in mind, I will use precise TargetContent ...

// [Replacing main component logic]

// ─── Shared Toolbar Components (same as Article editor) ────────────────────────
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

// ─── Full Article-style Toolbar ────────────────────────────────────────────────
function FullToolbar({ editor, isUploading, setIsUploading }: { editor: any, isUploading: boolean, setIsUploading: (b: boolean) => void }) {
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
            <Sep />
            <ToolBtn onClick={() => editor.chain().focus().undo().run()} active={false} title="Undo"><Undo2 size={15} /></ToolBtn>
            <ToolBtn onClick={() => editor.chain().focus().redo().run()} active={false} title="Redo"><Redo2 size={15} /></ToolBtn>
        </div>
    )
}

// ─── Mini TipTap Editor (for description field) ────────────────────────────────
function MiniEditor({ value, onChange, placeholder }: { value: string; onChange: (html: string) => void; placeholder?: string }) {
    const editor = useEditor({
        extensions: [
            StarterKit,
            Placeholder.configure({ placeholder: placeholder || 'Start writing...' }),
        ],
        content: value,
        immediatelyRender: false,
        onUpdate: ({ editor }) => onChange(editor.getHTML()),
        editorProps: {
            attributes: {
                class: 'prose prose-sm max-w-none min-h-[120px] px-4 py-3 outline-none focus:outline-none text-[#051c2c] leading-relaxed',
            },
        },
    })
    if (!editor) return null
    return (
        <div className="border border-slate-300 bg-white focus-within:border-[#007bff] transition-colors">
            <div className="flex items-center gap-0.5 border-b border-slate-200 px-2 py-1.5 bg-slate-50 flex-wrap">
                <button type="button" onClick={() => editor.chain().focus().toggleBold().run()}
                    className={`p-1.5 rounded transition-colors ${editor.isActive('bold') ? 'bg-[#007bff] text-white' : 'text-slate-500 hover:bg-slate-200'}`}>
                    <Bold size={14} />
                </button>
                <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()}
                    className={`p-1.5 rounded transition-colors ${editor.isActive('italic') ? 'bg-[#007bff] text-white' : 'text-slate-500 hover:bg-slate-200'}`}>
                    <Italic size={14} />
                </button>
                <div className="w-px h-5 bg-slate-200 mx-1" />
                <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                    className={`p-1.5 rounded transition-colors ${editor.isActive('heading', { level: 3 }) ? 'bg-[#007bff] text-white' : 'text-slate-500 hover:bg-slate-200'}`}>
                    <Heading2 size={14} />
                </button>
                <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()}
                    className={`p-1.5 rounded transition-colors ${editor.isActive('bulletList') ? 'bg-[#007bff] text-white' : 'text-slate-500 hover:bg-slate-200'}`}>
                    <List size={14} />
                </button>
                <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    className={`p-1.5 rounded transition-colors ${editor.isActive('orderedList') ? 'bg-[#007bff] text-white' : 'text-slate-500 hover:bg-slate-200'}`}>
                    <ListOrdered size={14} />
                </button>
                <div className="w-px h-5 bg-slate-200 mx-1" />
                <button type="button" onClick={() => editor.chain().focus().undo().run()} className="p-1.5 rounded text-slate-500 hover:bg-slate-200 transition-colors">
                    <Undo2 size={14} />
                </button>
                <button type="button" onClick={() => editor.chain().focus().redo().run()} className="p-1.5 rounded text-slate-500 hover:bg-slate-200 transition-colors">
                    <Redo2 size={14} />
                </button>
            </div>
            <EditorContent editor={editor} />
        </div>
    )
}

// ─── Full Content Editor (Article-style, for Explore More pages) ───────────────
function FullContentEditor({ value, onChange }: { value: string; onChange: (html: string) => void }) {
    const [isUploading, setIsUploading] = useState(false)
    const editor = useEditor({
        extensions: [
            StarterKit,
            ImageExt,
            TextStyle,
            Color,
            HtmlBoxExtension,
            Placeholder.configure({ placeholder: 'Write your full article-style content here...' }),
        ],
        content: value,
        immediatelyRender: false,
        onUpdate: ({ editor }) => onChange(editor.getHTML()),
        editorProps: {
            attributes: {
                class: 'article-editor-canvas focus:outline-none min-h-[400px] text-[#051c2c]',
            },
        },
    })

    if (!editor) return null

    return (
        <div className="border border-slate-300 bg-white focus-within:border-[#007bff] transition-colors">
            <FullToolbar editor={editor} isUploading={isUploading} setIsUploading={setIsUploading} />
            <div className="p-6 overflow-y-auto max-h-[600px]">
                <EditorContent editor={editor} />
            </div>
        </div>
    )
}

// ─── Career Entry Form (Create / Edit) ─────────────────────────────────────────

function CareerEntryForm({ onClose, editEntry, initialType, initialCompany }: { onClose: () => void; editEntry?: any; initialType?: string; initialCompany?: string; }) {
    const [type, setType] = useState(editEntry?.type || initialType || 'work')
    const [title, setTitle] = useState(editEntry?.title || '')
    const [company, setCompany] = useState(editEntry?.company || initialCompany || '')
    const [year, setYear] = useState(editEntry?.year || '')
    const [description, setDescription] = useState(editEntry?.description || '')
    const [content, setContent] = useState(editEntry?.content || '')
    const [showContent, setShowContent] = useState(!!editEntry?.content)
    const [isPending, startTransition] = useTransition()
    const router = useRouter()

    const handleSubmit = () => {
        if (!title || !company || !year || !description) return

        if (editEntry) {
            // Update existing entry
            startTransition(async () => {
                await updateCareerEntry(editEntry.id, { type, title, company, year, description, content: content || null })
                router.refresh()
                onClose()
            })
        } else {
            // Create new entry
            const fd = new FormData()
            fd.set('type', type)
            fd.set('title', title)
            fd.set('company', company)
            fd.set('year', year)
            fd.set('description', description)
            fd.set('content', content || '')
            fd.set('sortOrder', '0')

            startTransition(async () => {
                await createCareerEntry(fd)
                router.refresh()
                onClose()
            })
        }
    }

    return (
        <div className="bg-white border border-slate-200 p-6 shadow-lg mb-6 animate-in slide-in-from-top-2 duration-300">
            <h3 className="text-lg font-bold text-[#051c2c] mb-5 flex items-center gap-2">
                {editEntry ? <Edit3 size={18} className="text-[#007bff]" /> : <Plus size={18} className="text-[#007bff]" />}
                {editEntry ? 'Edit Entry' : 'New Career / Education Entry'}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Type</label>
                    <div className="flex gap-2">
                        <button type="button" onClick={() => setType('work')}
                            className={`flex-1 py-2.5 text-sm font-semibold border transition-all flex items-center justify-center gap-2 ${type === 'work' ? 'bg-[#051c2c] text-white border-[#051c2c]' : 'bg-white text-slate-500 border-slate-300 hover:border-[#051c2c]'}`}>
                            <Briefcase size={14} /> Work
                        </button>
                        <button type="button" onClick={() => setType('education')}
                            className={`flex-1 py-2.5 text-sm font-semibold border transition-all flex items-center justify-center gap-2 ${type === 'education' ? 'bg-[#051c2c] text-white border-[#051c2c]' : 'bg-white text-slate-500 border-slate-300 hover:border-[#051c2c]'}`}>
                            <GraduationCap size={14} /> Education
                        </button>
                    </div>
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Period</label>
                    <input type="text" value={year} onChange={e => setYear(e.target.value)}
                        placeholder="e.g. Apr 2025 – Dec 2025"
                        className="w-full bg-white border border-slate-300 px-3 py-2.5 text-[#051c2c] outline-none focus:border-[#007bff] transition-colors" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Title / Degree</label>
                    <input type="text" value={title} onChange={e => setTitle(e.target.value)}
                        placeholder="e.g. Associate Consultant"
                        className="w-full bg-white border border-slate-300 px-3 py-2.5 text-[#051c2c] outline-none focus:border-[#007bff] transition-colors" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Company / Institution</label>
                    <input type="text" value={company} onChange={e => setCompany(e.target.value)}
                        placeholder="e.g. Willis Towers Watson"
                        className="w-full bg-white border border-slate-300 px-3 py-2.5 text-[#051c2c] outline-none focus:border-[#007bff] transition-colors" />
                </div>
            </div>

            <div className="mb-5">
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Description</label>
                <MiniEditor value={description} onChange={setDescription} placeholder="Describe your role, key projects, tools used..." />
            </div>

            {/* Full Content (Explore More Page) — Same editor as Article */}
            <div className="mb-5">
                <button type="button" onClick={() => setShowContent(!showContent)}
                    className="flex items-center gap-2 text-sm font-semibold text-[#007bff] hover:text-[#051c2c] transition-colors mb-2">
                    <FileText size={14} /> {showContent ? 'Hide' : 'Add'} Full Content (Explore More Page)
                    {showContent ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
                {showContent && (
                    <div>
                        <p className="text-xs text-slate-400 mb-2">This content will appear on a dedicated article-style detail page. Uses the same editor as Articles.</p>
                        <FullContentEditor value={content} onChange={setContent} />
                    </div>
                )}
            </div>

            <div className="flex items-center gap-3">
                <button type="button" onClick={handleSubmit} disabled={isPending || !title || !company}
                    className="bg-[#051c2c] hover:bg-[#007bff] text-white px-6 py-2.5 font-bold tracking-wide transition-all disabled:opacity-50 flex items-center gap-2">
                    <Save size={16} /> {isPending ? 'Saving...' : editEntry ? 'Update Entry' : 'Save Entry'}
                </button>
                <button type="button" onClick={onClose} className="text-slate-500 hover:text-slate-700 text-sm font-medium">
                    Cancel
                </button>
            </div>
        </div>
    )
}

// ─── Achievement Form (Create / Edit) ──────────────────────────────────────────

function AchievementForm({ onClose, editAch }: { onClose: () => void; editAch?: any }) {
    const [title, setTitle] = useState(editAch?.title || '')
    const [year, setYear] = useState(editAch?.year || '')
    const [description, setDescription] = useState(editAch?.description || '')
    const [content, setContent] = useState(editAch?.content || '')
    const [showContent, setShowContent] = useState(!!editAch?.content)
    const [isPending, startTransition] = useTransition()
    const router = useRouter()

    const handleSubmit = () => {
        if (!title || !description) return

        if (editAch) {
            startTransition(async () => {
                await updateAchievement(editAch.id, { title, description, year: year || null, content: content || null })
                router.refresh()
                onClose()
            })
        } else {
            const fd = new FormData()
            fd.set('title', title)
            fd.set('description', description)
            fd.set('content', content || '')
            fd.set('year', year || '')
            fd.set('sortOrder', '0')

            startTransition(async () => {
                await createAchievement(fd)
                router.refresh()
                onClose()
            })
        }
    }

    return (
        <div className="bg-white border border-slate-200 p-6 shadow-lg mb-6 animate-in slide-in-from-top-2 duration-300">
            <h3 className="text-lg font-bold text-[#051c2c] mb-5 flex items-center gap-2">
                {editAch ? <Edit3 size={18} className="text-[#007bff]" /> : <Trophy size={18} className="text-[#007bff]" />}
                {editAch ? 'Edit Achievement' : 'New Achievement'}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Title</label>
                    <input type="text" value={title} onChange={e => setTitle(e.target.value)}
                        placeholder="e.g. Dean's List, 1st Place Economics Competition"
                        className="w-full bg-white border border-slate-300 px-3 py-2.5 text-[#051c2c] outline-none focus:border-[#007bff] transition-colors" />
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Year (optional)</label>
                    <input type="text" value={year} onChange={e => setYear(e.target.value)}
                        placeholder="e.g. 2024"
                        className="w-full bg-white border border-slate-300 px-3 py-2.5 text-[#051c2c] outline-none focus:border-[#007bff] transition-colors" />
                </div>
            </div>

            <div className="mb-5">
                <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">Description</label>
                <MiniEditor value={description} onChange={setDescription} placeholder="Describe the achievement, context, and impact..." />
            </div>

            {/* Full Content (Explore More Page) — Same editor as Article */}
            <div className="mb-5">
                <button type="button" onClick={() => setShowContent(!showContent)}
                    className="flex items-center gap-2 text-sm font-semibold text-[#007bff] hover:text-[#051c2c] transition-colors mb-2">
                    <FileText size={14} /> {showContent ? 'Hide' : 'Add'} Full Content (Explore More Page)
                    {showContent ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
                {showContent && (
                    <div>
                        <p className="text-xs text-slate-400 mb-2">This content will appear on a dedicated article-style detail page. Uses the same editor as Articles.</p>
                        <FullContentEditor value={content} onChange={setContent} />
                    </div>
                )}
            </div>

            <div className="flex items-center gap-3">
                <button type="button" onClick={handleSubmit} disabled={isPending || !title}
                    className="bg-[#051c2c] hover:bg-[#007bff] text-white px-6 py-2.5 font-bold tracking-wide transition-all disabled:opacity-50 flex items-center gap-2">
                    <Save size={16} /> {isPending ? 'Saving...' : editAch ? 'Update Achievement' : 'Save Achievement'}
                </button>
                <button type="button" onClick={onClose} className="text-slate-500 hover:text-slate-700 text-sm font-medium">
                    Cancel
                </button>
            </div>
        </div>
    )
}

// ─── Timeline Role Node (Square Node, exact Canva style) ──────────────────────────────────────────

function TimelineRoleNode({
    role, isFirst, isLast, onMoveUp, onMoveDown
}: {
    role: any; isFirst: boolean; isLast: boolean
    onMoveUp: () => void; onMoveDown: () => void
}) {
    const [expanded, setExpanded] = useState(false)
    const [mode, setMode] = useState<'view' | 'edit'>('view')
    const router = useRouter()

    const handleDelete = async () => {
        if (!window.confirm(`Delete "${role.title}"?`)) return
        try {
            await deleteCareerEntry(role.id)
            router.refresh()
        } catch (error: any) {
            alert('Failed to delete: ' + error.message)
        }
    }

    return (
        <div className="relative group flex items-start w-full transition-all">
            {/* Reorder Arrows (Hover only, far left) */}
            <div className="absolute left-[-28px] top-4 flex flex-col shrink-0 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                <button type="button" onClick={onMoveUp} disabled={isFirst} className="p-0.5 text-slate-300 hover:text-[#007bff] disabled:opacity-0 transition-colors"><ArrowUp size={12} /></button>
                <button type="button" onClick={onMoveDown} disabled={isLast} className="p-0.5 text-slate-300 hover:text-[#007bff] disabled:opacity-0 transition-colors"><ArrowDown size={12} /></button>
            </div>

            {/* The Timeline Line (connects nodes inside group) */}
            <div className={`absolute left-[11.5px] top-[28px] w-[1px] bg-[#e2e8f0] ${isLast ? 'h-[0]' : 'bottom-[-20px] z-0'}`} />

            {/* The Square Node */}
            <div className="relative z-10 w-[24px] h-[24px] mt-4 flex items-center justify-center bg-[#f8fafc] border-2 border-[#007bff] shrink-0">
                <div className="w-[8px] h-[8px] bg-[#007bff]" />
            </div>

            {/* Content Container */}
            <div className={`flex-1 ml-6 md:ml-10 py-3 ${mode === 'edit' ? 'bg-[#007bff]/[0.02] border border-[#007bff]/20 p-4 -ml-2 rounded' : ''}`}>
                {mode === 'view' ? (
                    <>
                        <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-6 mb-1">
                            {/* Date Area */}
                            <span className="text-[11px] md:text-[13px] font-extrabold text-[#007bff] uppercase tracking-widest whitespace-nowrap md:w-44 md:text-right shrink-0">
                                {role.year}
                            </span>

                            {/* Visual faint connector (hidden on mobile) */}
                            <div className="hidden md:block w-8 h-[1px] bg-slate-200 shrink-0" />

                            {/* Title & Chevron */}
                            <button type="button" onClick={() => setExpanded(!expanded)} className="flex-1 text-left min-w-0 flex items-center justify-between group/btn">
                                <h4 className="text-xl md:text-2xl font-bold text-[#051c2c] group-hover/btn:text-[#007bff] transition-colors">{role.title}</h4>
                                <ChevronDown size={20} className={`text-slate-300 transition-transform ${expanded ? 'rotate-180 text-[#007bff]' : ''}`} />
                            </button>
                        </div>

                        {/* Company Text & Actions */}
                        <div className="flex flex-col md:flex-row md:items-baseline justify-between md:pl-[248px]"> {/* 44(w) + 6(gap) + 8(line) + 4(gap) = 62 + base spacing */}
                            <div className="flex items-center gap-2">
                                <p className="text-[15px] font-medium text-slate-500">{role.company}</p>
                                {role.content && (
                                    <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 tracking-wider uppercase border border-emerald-100 rounded-sm">Explore More</span>
                                )}
                            </div>

                            {/* Hover Actions */}
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity mt-2 md:mt-0">
                                <button type="button" onClick={() => setMode('edit')} className="p-1.5 text-slate-400 hover:text-[#007bff] bg-white border border-slate-200 shadow-sm rounded ml-2"><Edit3 size={14} /></button>
                                <button type="button" onClick={handleDelete} className="p-1.5 text-slate-400 hover:text-red-500 bg-white border border-slate-200 shadow-sm rounded ml-1"><Trash2 size={14} /></button>
                            </div>
                        </div>

                        {/* Expandable Preview */}
                        {expanded && (
                            <div className="mt-6 md:pl-[248px]">
                                <div className="p-6 bg-white border border-slate-200 shadow-sm rounded-lg">
                                    <div className="prose prose-sm xl:prose-base max-w-none text-slate-600" dangerouslySetInnerHTML={{ __html: role.description }} />
                                    {role.content && (
                                        <div className="mt-4 pt-4 border-t border-slate-100">
                                            <p className="text-[11px] font-bold text-emerald-600 mb-2 uppercase tracking-widest">Full Explainer Content:</p>
                                            <div className="prose prose-sm max-w-none text-slate-500 max-h-48 overflow-y-auto pr-4 custom-scrollbar" dangerouslySetInnerHTML={{ __html: role.content }} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </>
                ) : (
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <p className="text-xs font-bold text-[#007bff] uppercase tracking-widest">✏️ Editing Role</p>
                            <button onClick={() => setMode('view')} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
                        </div>
                        <CareerEntryForm editEntry={role} onClose={() => setMode('view')} />
                    </div>
                )}
            </div>
        </div>
    )
}

// ─── Timeline Company Group ──────────────────────────────────────────

function TimelineCompanyGroup({
    company, type, roles, groupIndex, totalGroups,
    onMoveGroupUp, onMoveGroupDown,
    onMoveRoleUp, onMoveRoleDown,
}: {
    company: string; type: string; roles: any[]
    groupIndex: number; totalGroups: number
    onMoveGroupUp: () => void; onMoveGroupDown: () => void
    onMoveRoleUp: (i: number, dir: 'up' | 'down') => void; onMoveRoleDown: (i: number, dir: 'up' | 'down') => void
}) {
    const [showAddRole, setShowAddRole] = useState(false)

    return (
        <div className="mb-12">
            {/* Group Header Row */}
            <div className="flex items-center gap-4 mb-4 group relative bg-white border border-slate-200 rounded-xl p-4 shadow-sm">

                {/* Group Reorder Arrows */}
                <div className="absolute left-[-28px] top-1/2 -translate-y-1/2 flex flex-col shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button type="button" onClick={onMoveGroupUp} disabled={groupIndex === 0} className="p-0.5 text-slate-300 hover:text-[#051c2c] disabled:opacity-0 transition-colors"><ArrowUp size={14} /></button>
                    <button type="button" onClick={onMoveGroupDown} disabled={groupIndex === totalGroups - 1} className="p-0.5 text-slate-300 hover:text-[#051c2c] disabled:opacity-0 transition-colors"><ArrowDown size={14} /></button>
                </div>

                {/* Company Icon Marker */}
                <div className="w-[32px] h-[32px] rounded-full bg-gradient-to-tr from-[#051c2c] to-[#0a2d47] flex items-center justify-center shrink-0 shadow-md">
                    <Building size={14} className="text-white" />
                </div>

                {/* Company Details */}
                <div className="flex-1 min-w-0 flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                        <h3 className="text-xl font-black text-[#051c2c] uppercase tracking-wide">{company}</h3>
                        <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-sm ${type === 'work' ? 'bg-[#007bff]/10 text-[#007bff]' : 'bg-emerald-50 text-emerald-600'}`}>
                            {type === 'work' ? 'Work' : 'Education'}
                        </span>
                        <span className="text-xs text-slate-400 font-medium ml-2 px-2 border-l border-slate-200">{roles.length} roles</span>
                    </div>

                    <button type="button" onClick={() => setShowAddRole(!showAddRole)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold border rounded transition-colors ${showAddRole
                            ? 'bg-[#007bff] text-white border-[#007bff]'
                            : 'bg-white text-[#007bff] border-[#007bff]/20 hover:bg-[#007bff]/5'
                            }`}>
                        <Plus size={12} /> ADD NEW ROLE
                    </button>
                </div>
            </div>

            {/* Add Role Form Container */}
            {showAddRole && (
                <div className="ml-[54px] mb-6 p-5 bg-white border border-[#007bff]/20 rounded-lg shadow-sm">
                    <div className="flex justify-between items-center mb-4">
                        <p className="text-xs font-bold text-[#007bff] uppercase tracking-widest">➕ Adding role at: {company}</p>
                        <button onClick={() => setShowAddRole(false)} className="text-slate-400 hover:text-slate-600"><X size={16} /></button>
                    </div>
                    <CareerEntryForm initialCompany={company} initialType={type} onClose={() => setShowAddRole(false)} />
                </div>
            )}

            {/* Timeline Nodes Container */}
            <div className="relative pl-3">
                <div className="space-y-0">
                    {roles.map((role, i) => (
                        <TimelineRoleNode
                            key={role.id}
                            role={role}
                            isFirst={i === 0}
                            isLast={i === roles.length - 1}
                            onMoveUp={() => onMoveRoleUp(i, 'up')}
                            onMoveDown={() => onMoveRoleDown(i, 'down')}
                        />
                    ))}
                </div>
            </div>
        </div>
    )
}


// ─── Achievement Card (with Edit button) ───────────────────────────────────────

function AchievementCard({ ach, onEdit }: { ach: any; onEdit: (ach: any) => void }) {
    const [isPending, startTransition] = useTransition()
    const router = useRouter()

    const handleDelete = async () => {
        if (!window.confirm('Delete this achievement?')) return
        try {
            await deleteAchievement(ach.id)
            startTransition(() => {
                router.refresh()
            })
        } catch (error: any) {
            alert('Failed to delete: ' + error.message)
        }
    }

    return (
        <div className={`bg-white border border-slate-200 p-4 shadow-sm hover:shadow-md transition-all ${isPending ? 'opacity-50' : ''}`}>
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                    <div className="w-10 h-10 bg-[#007bff]/10 flex items-center justify-center shrink-0">
                        <Trophy size={18} className="text-[#007bff]" />
                    </div>
                    <div className="min-w-0">
                        {ach.year && <span className="text-[10px] font-bold text-[#007bff] uppercase tracking-widest">{ach.year}</span>}
                        <h4 className="text-base font-bold text-[#051c2c]">{ach.title}</h4>
                        <div className="prose prose-sm max-w-none text-slate-600 mt-1"
                            dangerouslySetInnerHTML={{ __html: ach.description }} />
                        {ach.content && <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 tracking-wider uppercase mt-2 inline-block">Has Explore More</span>}
                    </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                    <button type="button" onClick={() => onEdit(ach)}
                        className="p-2 text-slate-400 hover:text-[#007bff] transition-colors" title="Edit">
                        <Edit3 size={16} />
                    </button>
                    <button type="button" onClick={handleDelete}
                        className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>
        </div>
    )
}

// ─── Main Component ────────────────────────────────────────────────────────────

interface Props {
    initialCareerEntries: any[]
    initialAchievements: any[]
    initialResumeUrl?: string
    initialBio?: string
}

export default function AdminAboutClient({ initialCareerEntries, initialAchievements, initialResumeUrl = '', initialBio = '' }: Props) {
    const [showCareerForm, setShowCareerForm] = useState(false)
    const [showAchievementForm, setShowAchievementForm] = useState(false)
    const [editingAchievement, setEditingAchievement] = useState<any>(null)

    const sortInitial = (entries: any[]) =>
        [...entries].sort((a, b) => a.sortOrder - b.sortOrder)

    const [workEntries, setWorkEntries] = useState<any[]>(
        sortInitial(initialCareerEntries.filter((e: any) => e.type === 'work'))
    )
    const [educationEntries, setEducationEntries] = useState<any[]>(
        sortInitial(initialCareerEntries.filter((e: any) => e.type === 'education'))
    )

    // Helper to group flat entries by company while preserving general order
    const groupEntries = (entries: any[]) => {
        const groups: { company: string, roles: any[], type: string }[] = []
        entries.forEach(entry => {
            const existing = groups.find(g => g.company === entry.company)
            if (existing) {
                existing.roles.push(entry)
            } else {
                groups.push({ company: entry.company, roles: [entry], type: entry.type })
            }
        })
        return groups
    }

    const workGroups = groupEntries(workEntries)
    const eduGroups = groupEntries(educationEntries)

    // Reorder whole groups
    const handleGroupReorder = (type: 'work' | 'education', groupIndex: number, dir: 'up' | 'down') => {
        const groups = type === 'work' ? [...workGroups] : [...eduGroups]
        const swapIdx = dir === 'up' ? groupIndex - 1 : groupIndex + 1
        if (swapIdx < 0 || swapIdx >= groups.length) return

        [groups[groupIndex], groups[swapIdx]] = [groups[swapIdx], groups[groupIndex]]

        // Flatten
        const newFlat = groups.flatMap(g => g.roles)

        if (type === 'work') setWorkEntries(newFlat)
        else setEducationEntries(newFlat)

        updateCareerEntriesOrder(newFlat.map(e => e.id)).catch(console.error)
    }

    // Reorder roles within a group
    const handleRoleReorder = (type: 'work' | 'education', company: string, roleIndex: number, dir: 'up' | 'down') => {
        const groups = type === 'work' ? [...workGroups] : [...eduGroups]
        const groupIdx = groups.findIndex(g => g.company === company)
        if (groupIdx === -1) return

        const group = { ...groups[groupIdx], roles: [...groups[groupIdx].roles] }
        const swapIdx = dir === 'up' ? roleIndex - 1 : roleIndex + 1
        if (swapIdx < 0 || swapIdx >= group.roles.length) return

        [group.roles[roleIndex], group.roles[swapIdx]] = [group.roles[swapIdx], group.roles[roleIndex]]
        groups[groupIdx] = group

        // Flatten
        const newFlat = groups.flatMap(g => g.roles)

        if (type === 'work') setWorkEntries(newFlat)
        else setEducationEntries(newFlat)

        updateCareerEntriesOrder(newFlat.map(e => e.id)).catch(console.error)
    }

    const handleEditAchievement = (ach: any) => {
        setEditingAchievement(ach)
        setShowAchievementForm(false)
    }

    return (
        <div className="space-y-10">

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <BioEditor initialBio={initialBio} />
                <ResumeUploader initialUrl={initialResumeUrl} />
            </div>

            {/* ─── Career Entries ──────────────────────────────────────────── */}
            <section>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-[#051c2c] flex items-center gap-2">
                        <Briefcase size={20} className="text-[#007bff]" /> Work Experience
                        <span className="text-sm font-normal text-slate-400">({workEntries.length})</span>
                    </h2>
                    <button onClick={() => setShowCareerForm(v => !v)}
                        className="flex items-center gap-2 text-sm font-semibold text-[#007bff] hover:text-[#051c2c] transition-colors px-3 py-1.5 border border-[#007bff]/30 hover:border-[#051c2c] bg-white rounded">
                        <Plus size={14} /> Add New Organization
                    </button>
                </div>

                {showCareerForm && <div className="mb-6 p-4 border border-[#007bff] bg-[#007bff]/5 rounded-xl"><CareerEntryForm onClose={() => setShowCareerForm(false)} /></div>}

                <div className="space-y-2">
                    {workGroups.map((group, i) => (
                        <TimelineCompanyGroup
                            key={group.company}
                            company={group.company}
                            type="work"
                            roles={group.roles}
                            groupIndex={i}
                            totalGroups={workGroups.length}
                            onMoveGroupUp={() => handleGroupReorder('work', i, 'up')}
                            onMoveGroupDown={() => handleGroupReorder('work', i, 'down')}
                            onMoveRoleUp={(roleIdx, dir) => handleRoleReorder('work', group.company, roleIdx, dir)}
                            onMoveRoleDown={(roleIdx, dir) => handleRoleReorder('work', group.company, roleIdx, dir)}
                        />
                    ))}
                    {workEntries.length === 0 && !showCareerForm && (
                        <p className="text-slate-400 italic text-sm py-4">No work entries yet. Click &quot;Add New Organization&quot; to create one.</p>
                    )}
                </div>
            </section>

            {/* ─── Education ──────────────────────────────────────────────── */}
            <section>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-[#051c2c] flex items-center gap-2">
                        <GraduationCap size={20} className="text-[#007bff]" /> Education
                        <span className="text-sm font-normal text-slate-400">({educationEntries.length})</span>
                    </h2>
                </div>

                <div className="space-y-2">
                    {eduGroups.map((group, i) => (
                        <TimelineCompanyGroup
                            key={group.company}
                            company={group.company}
                            type="education"
                            roles={group.roles}
                            groupIndex={i}
                            totalGroups={eduGroups.length}
                            onMoveGroupUp={() => handleGroupReorder('education', i, 'up')}
                            onMoveGroupDown={() => handleGroupReorder('education', i, 'down')}
                            onMoveRoleUp={(roleIdx, dir) => handleRoleReorder('education', group.company, roleIdx, dir)}
                            onMoveRoleDown={(roleIdx, dir) => handleRoleReorder('education', group.company, roleIdx, dir)}
                        />
                    ))}
                    {educationEntries.length === 0 && (
                        <p className="text-slate-400 italic text-sm py-4">No education entries yet. Use the &quot;Add Entry&quot; button above with &quot;Education&quot; type.</p>
                    )}
                </div>
            </section>


            {/* ─── Achievements ────────────────────────────────────────────── */}
            <section>
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-[#051c2c] flex items-center gap-2">
                        <Trophy size={20} className="text-[#007bff]" /> Achievements
                        <span className="text-sm font-normal text-slate-400">({initialAchievements.length})</span>
                    </h2>
                    {!showAchievementForm && !editingAchievement && (
                        <button onClick={() => setShowAchievementForm(true)}
                            className="flex items-center gap-2 text-sm font-semibold text-[#007bff] hover:text-[#051c2c] transition-colors px-3 py-1.5 border border-[#007bff]/30 hover:border-[#051c2c] bg-white">
                            <Plus size={14} /> Add Achievement
                        </button>
                    )}
                </div>

                {showAchievementForm && <AchievementForm onClose={() => setShowAchievementForm(false)} />}
                {editingAchievement && (
                    <AchievementForm
                        editAch={editingAchievement}
                        onClose={() => setEditingAchievement(null)}
                    />
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {initialAchievements.map((ach: any) => (
                        <AchievementCard key={ach.id} ach={ach} onEdit={handleEditAchievement} />
                    ))}
                </div>
                {initialAchievements.length === 0 && !showAchievementForm && (
                    <p className="text-slate-400 italic text-sm py-4">No achievements yet. Click &quot;Add Achievement&quot; to create one.</p>
                )}
            </section>

            {/* Article-style editor CSS (same as AdminArticleForm) */}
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
        </div>
    )
}
