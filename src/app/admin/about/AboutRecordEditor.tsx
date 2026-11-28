'use client'

import { useEffect, useRef, useState, useTransition } from 'react'
import type { Achievement, CareerEntry } from '@prisma/client'
import { X } from 'lucide-react'
import { removeAboutRecord, saveAboutRecord, type AboutRecordKind } from '@/app/actions/about'
import { aboutImageTypes, AboutFilePicker, AboutTextEditor, uploadAboutFile } from './AboutFields'
import CareerPeriodField from './CareerPeriodField'

export type AboutEntry = CareerEntry | Achievement
const nouns = { work: 'role', education: 'education', achievement: 'achievement' }

export default function AboutRecordEditor({ kind, entry, organizations, onClose, onSaved }: {
  kind: AboutRecordKind; entry?: AboutEntry; organizations: string[]; onClose: () => void; onSaved: (message: string) => void
}) {
  const career = entry && 'company' in entry ? entry : undefined
  const dialog = useRef<HTMLDialogElement>(null)
  const [type, setType] = useState(kind)
  const [title, setTitle] = useState(entry?.title.trim() ?? '')
  const [company, setCompany] = useState(career?.company ?? '')
  const [year, setYear] = useState(entry?.year ?? '')
  const [description, setDescription] = useState(entry?.description ?? '')
  const [content, setContent] = useState(entry?.content ?? '')
  const [image, setImage] = useState(career?.journeyImage ?? '')
  const [focalX, setFocalX] = useState(career?.journeyFocalX ?? 50)
  const [focalY, setFocalY] = useState(career?.journeyFocalY ?? 50)
  const [upload, setUpload] = useState<'timeline' | 'detail' | null>(null)
  const [error, setError] = useState('')
  const [pending, startTransition] = useTransition()
  const locked = pending || !!upload
  const isAchievement = type === 'achievement'
  const noun = nouns[kind]

  useEffect(() => { dialog.current?.showModal() }, [])

  async function uploadImage(file: File) {
    setError('')
    setUpload('timeline')
    try { setImage(await uploadAboutFile(file)) }
    catch (error) { setError(error instanceof Error ? error.message : 'Could not upload the image.') }
    finally { setUpload(null) }
  }

  function save() {
    setError('')
    startTransition(async () => {
      try {
        const fields = { id: entry?.id, title, year, description, content }
        const result = await saveAboutRecord(type === 'achievement' ? { ...fields, kind: type } :
          { ...fields, kind: type, company, journeyImage: image, journeyFocalX: focalX, journeyFocalY: focalY })
        if (result.error) { setError(result.error); return }
        onSaved(entry ? 'Changes saved.' : 'New entry added.')
        dialog.current?.close()
      } catch { setError('Could not save this entry. Your edits are still here. Try again.') }
    })
  }

  function remove() {
    if (!entry || !window.confirm(`Permanently delete “${entry.title.trim()}”?`)) return
    setError('')
    startTransition(async () => {
      try {
        await removeAboutRecord(kind, entry.id)
        onSaved('Entry deleted.')
        dialog.current?.close()
      } catch { setError('Could not delete this entry. Try again.') }
    })
  }

  return <dialog ref={dialog} className="about-record-dialog" aria-labelledby="about-editor-heading" onClose={onClose}
    onCancel={(event) => { if (locked) event.preventDefault() }}>
    <form className="cms-form about-record-form" onSubmit={(event) => { event.preventDefault(); if (!locked) save() }}>
      <header className="about-dialog-header">
        <h2 id="about-editor-heading">{entry ? `Edit ${noun}` : `Add ${noun}`}</h2>
        <button type="button" className="button cms-secondary about-dialog-close" aria-label="Close editor" disabled={locked} onClick={() => dialog.current?.close()}><X size={19} aria-hidden="true" /></button>
      </header>
      <div className="about-dialog-fields">
        <div className="about-field-pair">
          <label>{isAchievement ? 'Achievement name' : type === 'work' ? 'Role title' : 'Degree or programme'}<input value={title} required autoFocus disabled={pending} onChange={(event) => setTitle(event.target.value)} /></label>
          {isAchievement ? <label>Year <span className="about-optional">optional</span><input inputMode="numeric" value={year} disabled={pending} onChange={(event) => setYear(event.target.value)} /></label> :
            <label>{type === 'work' ? 'Organization' : 'Institution'}<input list="about-organizations" value={company} required disabled={pending} onChange={(event) => setCompany(event.target.value)} />
              <datalist id="about-organizations">{organizations.map((name) => <option key={name} value={name} />)}</datalist>
            </label>}
        </div>
        {!isAchievement && <CareerPeriodField initial={entry?.year ?? ''} onChange={setYear} disabled={pending} />}
        <div>
          <p className="about-field-title">{isAchievement ? 'Summary' : 'Summary and highlights'}</p>
          <p className="cms-field-hint">{isAchievement ? 'Describe what you achieved and your contribution in a short paragraph.' : 'Start with a short overview. Add results or responsibilities as bullets.'}</p>
          <AboutTextEditor label="Summary" hint="Write a short summary…" value={description} onChange={setDescription} disabled={locked} />
        </div>
        <details className="about-field-disclosure">
          <summary>Full story <span className="about-optional">{content ? 'Added' : 'Optional'}</span></summary>
          <p className="cms-field-hint">Adds a separate detail page linked from About.</p>
          <AboutTextEditor full label="Full story" hint="Add more context, images or exhibits…" value={content} onChange={setContent}
            disabled={locked} onUploading={(value) => setUpload(value ? 'detail' : null)} onError={setError} />
        </details>
        {type === 'work' && <details className="about-field-disclosure">
          <summary>Home timeline image <span className="about-optional">{image ? 'Added' : 'Optional'}</span></summary>
          <p className="cms-field-hint">This image appears on the Home career timeline. Use the preview to adjust its crop.</p>
          {image && <div className="career-cms-preview">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt="Home timeline crop preview" style={{ objectPosition: `${focalX}% ${focalY}%` }} />
          </div>}
          <div className="about-cms-actions">
            <AboutFilePicker label={upload === 'timeline' ? 'Uploading…' : 'Upload timeline image'} accept={aboutImageTypes} disabled={locked} onPick={(file) => void uploadImage(file)} />
            {image && <button type="button" className="text-link" disabled={locked} onClick={() => setImage('')}>Use default artwork</button>}
          </div>
          <label>Image URL<input value={image} disabled={locked} onChange={(event) => setImage(event.target.value)} /></label>
          {image && <div className="about-field-pair">
            <label>Horizontal crop (%)<input type="range" min={0} max={100} value={focalX} disabled={locked} onChange={(event) => setFocalX(Number(event.target.value))} /></label>
            <label>Vertical crop (%)<input type="range" min={0} max={100} value={focalY} disabled={locked} onChange={(event) => setFocalY(Number(event.target.value))} /></label>
          </div>}
        </details>}
        {entry && <details className="about-field-disclosure">
          <summary>Manage entry</summary>
          {!isAchievement && <label>Section<select disabled={pending} value={type} onChange={(event) => setType(event.target.value as 'work' | 'education')}>
            <option value="work">Work experience</option><option value="education">Education</option>
          </select></label>}
          <p className="cms-field-hint">Deleting removes this entry and its detail link from the site.</p>
          <button type="button" className="button cms-secondary about-delete" onClick={remove} disabled={locked}>Permanently delete entry</button>
        </details>}
      </div>
      <footer className="about-dialog-footer">
        {error && <p role="alert" data-error="true">{error}</p>}
        {upload && <p role="status">Uploading image…</p>}
        <button className="button button-dark" disabled={locked}>{pending ? 'Saving…' : 'Save entry'}</button>
        <button type="button" className="button cms-secondary" disabled={locked} onClick={() => dialog.current?.close()}>Cancel</button>
      </footer>
    </form>
  </dialog>
}
