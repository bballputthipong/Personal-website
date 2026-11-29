'use client'

import { useRef } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import ImageExtension from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import { TextStyle } from '@tiptap/extension-text-style'
import { Color } from '@tiptap/extension-color'
import { CropImageInput } from '@/components/admin/CropImageInput'
import { HtmlBoxExtension } from '@/components/admin/ChartBlockExtension'
import { Bold, Italic, List, ListOrdered, Undo2, Redo2, Upload } from 'lucide-react'

export const aboutImageTypes = 'image/jpeg,image/png,image/webp,image/avif,image/gif'

export async function uploadAboutFile(file: File) {
  const body = new FormData()
  body.set('file', file)
  body.set('prefix', 'about')
  const response = await fetch('/api/upload', { method: 'POST', body })
  const data = await response.json()
  if (!response.ok || !data.url) throw new Error(data.error || 'The file could not be uploaded.')
  return data.url as string
}

export function AboutFilePicker({ label, accept, disabled, onPick }: {
  label: string; accept: string; disabled: boolean; onPick: (file: File) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  return <>
    <button type="button" className="button cms-secondary" disabled={disabled} onClick={() => input.current?.click()}>
      <Upload size={16} aria-hidden="true" /> {label}
    </button>
    {accept.startsWith('image/') ? <CropImageInput inputRef={input} accept={accept} hidden onPick={([file]) => onPick(file)} /> :
      <input ref={input} type="file" accept={accept} hidden onChange={(event) => {
        const file = event.currentTarget.files?.[0]
        if (file) onPick(file)
        event.currentTarget.value = ''
      }} />}
  </>
}

export function AboutTextEditor({ label, hint, value, onChange, onUploading, onError, disabled = false, full = false }: {
  label: string; hint: string; value: string; onChange: (html: string) => void; disabled?: boolean; full?: boolean
  onUploading?: (value: boolean) => void; onError?: (msg: string) => void
}) {
  const editor = useEditor({
    extensions: full ? [StarterKit, ImageExtension, TextStyle, Color, HtmlBoxExtension, Placeholder.configure({ placeholder: hint })] :
      [StarterKit, Placeholder.configure({ placeholder: hint })],
    content: value,
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? '' : editor.getHTML()),
    editorProps: { attributes: { 'aria-label': label, 'aria-multiline': 'true', role: 'textbox', class: 'prose max-w-none about-editor-canvas' } },
  })

  if (!editor) return null

  const tools = [
    { name: 'Bold', Icon: Bold, active: editor.isActive('bold'), run: () => editor.chain().focus().toggleBold().run() },
    { name: 'Italic', Icon: Italic, active: editor.isActive('italic'), run: () => editor.chain().focus().toggleItalic().run() },
    { name: 'Bulleted list', Icon: List, active: editor.isActive('bulletList'), run: () => editor.chain().focus().toggleBulletList().run() },
    { name: 'Numbered list', Icon: ListOrdered, active: editor.isActive('orderedList'), run: () => editor.chain().focus().toggleOrderedList().run() },
    { name: 'Undo', Icon: Undo2, run: () => editor.chain().focus().undo().run() },
    { name: 'Redo', Icon: Redo2, run: () => editor.chain().focus().redo().run() },
  ]

  async function addImage(file: File) {
    if (!editor) return
    onUploading?.(true)
    onError?.('')
    try { editor.chain().focus().setImage({ src: await uploadAboutFile(file) }).run() }
    catch { onError?.('The image could not be uploaded. Try again.') }
    finally { onUploading?.(false) }
  }

  return <div className="about-text-editor" data-full={full}>
    <div className="about-editor-tools" role="group" aria-label={`${label} formatting`}>
      {tools.map(({ name, Icon, active, run }) => <button key={name} type="button" title={name} aria-label={name}
        aria-pressed={active} disabled={disabled} onClick={run}><Icon size={16} aria-hidden="true" /></button>)}
      {full && <AboutFilePicker label="Insert image" accept={aboutImageTypes} disabled={disabled} onPick={addImage} />}
      <details className="about-editor-more">
        <summary>More formatting</summary>
        <div>
          {(full ? [1, 2, 3, 4] as const : [3] as const).map((level) => <button key={level} type="button" disabled={disabled}
            onClick={() => editor.chain().focus().toggleHeading({ level }).run()}>Heading {level}</button>)}
          {full && <>
            <button type="button" disabled={disabled} onClick={() => editor.chain().focus().toggleStrike().run()}>Strikethrough</button>
            <button type="button" disabled={disabled} onClick={() => editor.chain().focus().toggleCode().run()}>Inline code</button>
            <button type="button" disabled={disabled} onClick={() => editor.chain().focus().toggleBlockquote().run()}>Quote</button>
            <button type="button" disabled={disabled} onClick={() => editor.chain().focus().setHorizontalRule().run()}>Divider</button>
            <button type="button" disabled={disabled} onClick={() => editor.chain().focus().insertContent({ type: 'htmlBox' }).run()}>HTML exhibit</button>
            <button type="button" disabled={disabled} onClick={() => editor.chain().focus().unsetColor().run()}>Default colour</button>
            {(['#007bff', '#16a34a', '#dc2626'] as const).map((color, index) => <button type="button" key={color} disabled={disabled}
              onClick={() => editor.chain().focus().setColor(color).run()}>{['Blue', 'Green', 'Red'][index]}</button>)}
          </>}
        </div>
      </details>
    </div>
    <EditorContent editor={editor} />
  </div>
}
