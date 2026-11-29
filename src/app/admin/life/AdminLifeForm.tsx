'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { saveLife } from '@/app/actions/life'
import { emptyJournal, lifeCategories, lifeRatios, lifeTypes, type Journal, type LifeMedia } from '@/lib/life-journal'
import { CropImageInput, ImageCropQueue } from '@/components/admin/CropImageInput'
import { LifeTile } from '@/components/life/LifeCard'
import { LifeViewerBody } from '@/components/life/LifeViewer'

const images = 'image/jpeg,image/png,image/webp,image/gif,image/avif'
const videos = 'video/mp4,video/webm'

export default function AdminLifeForm({ initial, id, published }: { initial?: Journal; id?: string; published?: boolean }) {
  const router = useRouter()
  const [post, setPost] = useState(initial || emptyJournal)
  const [mobile, setMobile] = useState(false)
  const [view, setView] = useState<'tile' | 'viewer'>('tile')
  const [uploading, setUploading] = useState(false)
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [failed, setFailed] = useState(false)
  const dirty = useRef(false)
  const uploadLock = useRef(false)
  const busy = pending || uploading

  useEffect(() => {
    const unload = (event: BeforeUnloadEvent) => { if (dirty.current) { event.preventDefault(); event.returnValue = '' } }
    const confirmNavigation = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest('a[href]')
      if (dirty.current && link && !(link as HTMLAnchorElement).target && !window.confirm('Discard unsaved changes?')) {
        event.preventDefault()
        event.stopPropagation()
      }
    }
    window.addEventListener('beforeunload', unload)
    document.addEventListener('click', confirmNavigation, true)
    return () => { window.removeEventListener('beforeunload', unload); document.removeEventListener('click', confirmNavigation, true) }
  }, [])

  function change(value: Partial<Journal>) {
    dirty.current = true
    setPost((previous) => ({ ...previous, ...value }))
  }

  const [droppedImages, setDroppedImages] = useState<File[]>([])

  async function upload(files: File[], kind: 'image' | 'video' | 'poster') {
    if (!files.length || uploadLock.current || pending) return
    setFailed(false)
    const accepted = kind === 'video' ? videos : images
    if (files.some((file) => !accepted.split(',').includes(file.type) || file.size < 1 || file.size > 25 * 1024 * 1024)) {
      setFailed(true); setFeedback('Choose supported files up to 25 MB each.'); return
    }
    if ((kind === 'image' && post.media.length + files.length > 10) || (kind !== 'image' && files.length > 1)) {
      setFailed(true); setFeedback(kind === 'image' ? 'Choose up to 10 images in total.' : 'Choose one file.'); return
    }
    uploadLock.current = true
    setUploading(true)
    try {
      for (const [index, file] of files.entries()) {
        setFeedback(`Uploading ${index + 1} of ${files.length}…`)
        const form = new FormData()
        form.set('file', file)
        form.set('kind', kind === 'video' ? 'video' : 'image')
        const response = await fetch('/api/life-media', { method: 'POST', body: form })
        const data = await response.json()
        if (!response.ok || !data.url) throw Error(data.error || 'Upload failed.')
        const item = data as LifeMedia
        dirty.current = true
        setPost((current) => kind === 'poster' ? { ...current, poster: item.url } :
          kind === 'video' ? { ...current, media: [item], coverId: item.id } :
            { ...current, media: [...current.media, item], coverId: current.coverId || item.id })
      }
      setFeedback('Upload complete.')
    } catch (error) {
      setFailed(true); setFeedback(error instanceof Error ? error.message : 'Upload failed.')
    } finally {
      uploadLock.current = false
      setUploading(false)
    }
  }

  function reorder(index: number, offset: number) {
    const media = [...post.media]
    const next = index + offset
    if (next < 0 || next >= media.length) return
    ;[media[index], media[next]] = [media[next], media[index]]
    change({ media })
  }

  async function save(publish: boolean) {
    setPending(true); setFailed(false); setFeedback('Saving…')
    try {
      const newId = await saveLife(post, publish, id)
      dirty.current = false
      if (!id) router.replace(`/admin/life?edit=${encodeURIComponent(newId)}`)
      router.refresh()
      setFeedback(publish ? 'Post published.' : 'Draft saved.')
    } catch (error) {
      setFailed(true); setFeedback(error instanceof Error ? error.message : 'Could not save the post.')
    } finally { setPending(false) }
  }

  return <div className="life-composer">
    <form className="cms-form" onSubmit={(event) => event.preventDefault()}>
      <fieldset disabled={busy}>
        <legend>Post type</legend>
        <div className="life-picker">{lifeTypes.map((type) => <button type="button" key={type} aria-pressed={post.type === type} onClick={() => {
          if (type === post.type) return
          if (post.media.length && !window.confirm('Change type and remove the selected files from this post?')) return
          change({ type, media: [], poster: '', coverId: '' })
        }}>{type === 'IMAGE' ? 'Image' : type === 'VIDEO' ? 'Video' : 'Plain text'}</button>)}</div>
        {post.type === 'TEXT' ? <label>Text body<textarea rows={6} maxLength={10000} value={post.textBody} onChange={(e) => change({ textBody: e.target.value })} /></label> : <>
          <div className="life-drop" onDragOver={(event) => event.preventDefault()} onDrop={(event) => {
            event.preventDefault()
            const files = Array.from(event.dataTransfer.files)
            if (post.type === 'VIDEO') void upload(files, 'video')
            else if (files.length && files.length + post.media.length <= 10 && files.every((file) => images.split(',').includes(file.type) && file.size <= 25 * 1024 * 1024)) setDroppedImages(files)
            else void upload(files, 'image')
          }}>
            {post.type === 'IMAGE' ? <label>Images ({post.media.length}/10)<CropImageInput multiple accept={images} onPick={(files) => void upload(files, 'image')} /></label> :
              <label>Video<input type="file" accept={videos} onChange={(event) => {
                void upload(Array.from(event.target.files || []), 'video')
                event.target.value = ''
              }} /></label>}
            {droppedImages.length > 0 && <ImageCropQueue files={droppedImages} onCancel={() => setDroppedImages([])} onComplete={(files) => {
              setDroppedImages([])
              void upload(files, 'image')
            }} />}
          </div>
          {post.type === 'VIDEO' && <>
            <label>Video poster<CropImageInput accept={images} onPick={(files) => void upload(files, 'poster')} /></label>
            {post.poster && <button type="button" className="text-link" onClick={() => change({ poster: '' })}>Remove poster</button>}
          </>}
          {post.media.map((item, index) => <div className="life-upload-row" key={item.id}>
            {post.type === 'IMAGE' ? <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.url} alt="" />
              <label>Alt text for image {index + 1}<input maxLength={300} value={item.alt} onChange={(event) => change({ media: post.media.map((file) => file.id === item.id ? { ...file, alt: event.target.value } : file) })} /></label>
              <button type="button" disabled={index === 0} onClick={() => reorder(index, -1)}>Move up</button>
              <button type="button" disabled={index === post.media.length - 1} onClick={() => reorder(index, 1)}>Move down</button>
              <button type="button" aria-pressed={post.coverId === item.id} onClick={() => change({ coverId: item.id })}>{post.coverId === item.id ? 'Cover selected' : 'Set cover'}</button>
            </> : <span>Video attached</span>}
            <button type="button" onClick={() => {
              const media = post.media.filter((file) => file.id !== item.id)
              change({ media, coverId: item.id === post.coverId ? media[0]?.id || '' : post.coverId })
            }}>Remove</button>
          </div>)}
        </>}
      </fieldset>
      <fieldset disabled={busy}>
        <legend>Cover and category</legend>
        <div className="life-picker" role="group" aria-label="Display ratio">{lifeRatios.map((ratio) => <button type="button" key={ratio} aria-pressed={post.ratio === ratio} onClick={() => change({ ratio })}>{ratio}</button>)}</div>
        {post.type !== 'TEXT' && <>
          <label>Horizontal crop position<input type="range" min={0} max={100} value={post.x} onChange={(e) => change({ x: Number(e.target.value) })} /></label>
          <label>Vertical crop position<input type="range" min={0} max={100} value={post.y} onChange={(e) => change({ y: Number(e.target.value) })} /></label>
        </>}
        <label>Category<select value={post.category} onChange={(event) => change({ category: event.target.value as Journal['category'] })}>{lifeCategories.map((item) => <option key={item}>{item}</option>)}</select></label>
      </fieldset>
      <fieldset disabled={busy}>
        <legend>Caption and details</legend>
        <label>Caption (optional)<textarea rows={3} maxLength={1000} value={post.caption} onChange={(e) => change({ caption: e.target.value })} /></label>
        <label>Details (optional)<textarea rows={5} maxLength={10000} value={post.detail} onChange={(e) => change({ detail: e.target.value })} /></label>
      </fieldset>
      <div className="project-cms-actions">
        <button type="button" className="button project-cms-secondary" disabled={busy} onClick={() => void save(false)}>Save draft</button>
        <button type="button" className="button button-dark" disabled={busy} onClick={() => void save(true)}>{published ? 'Update published post' : 'Publish'}</button>
      </div>
      <p role={failed ? 'alert' : 'status'}>{feedback}</p>
    </form>
    <aside className="life-live">
      <h2>Live preview</h2>
      <div className="life-picker">
        <button type="button" aria-pressed={!mobile} onClick={() => setMobile(false)}>Desktop</button>
        <button type="button" aria-pressed={mobile} onClick={() => setMobile(true)}>Mobile</button>
        <button type="button" aria-pressed={view === 'tile'} onClick={() => setView('tile')}>Feed tile</button>
        <button type="button" aria-pressed={view === 'viewer'} onClick={() => setView('viewer')}>Viewer</button>
      </div>
      <div className={`life-preview-${view}${mobile ? ' life-preview-mobile' : ''}`}>
        {view === 'tile' ? <><LifeTile post={post} />{post.caption && <p className="life-caption">{post.caption}</p>}</> :
          <LifeViewerBody key={`${post.type}-${post.coverId}-${post.media.length}`} post={{ ...post, id: 'preview', date: '', mock: false }} />}
      </div>
    </aside>
  </div>
}
