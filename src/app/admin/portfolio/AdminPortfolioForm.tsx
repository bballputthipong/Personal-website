'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { Portfolio } from '@prisma/client'
import { CropImageInput } from '@/components/admin/CropImageInput'
import { savePortfolio } from '@/app/actions/portfolio'
import { projectArtwork, projectWorkflow } from '@/lib/project-presentation'

type MediaName = 'coverImageUrl' | 'methodologyImage' | 'pdfAttachmentUrl'

function MediaField({ name, label, initial, fallback }: { name: MediaName; label: string; initial?: string | null; fallback?: string }) {
  const [url, setUrl] = useState(initial || '')
  const image = name !== 'pdfAttachmentUrl'
  const safeUrl = /^(https:\/\/|\/(?![/\\]))/i.test(url) ? url : ''
  const shown = safeUrl || fallback
  return <div className="project-cms-media">
    <label>{label}<input name={name} placeholder="/editorial/cover.webp or https://…" value={url} onChange={(e) => setUrl(e.target.value)} /></label>
    {image ? <label>Upload image<CropImageInput name={`${name}File`} /></label> :
      <label>Upload PDF<input type="file" name={`${name}File`} accept="application/pdf" /></label>}
    {url && <button type="button" className="text-link" onClick={() => setUrl('')}>Clear saved URL</button>}
    {shown && (image
      // eslint-disable-next-line @next/next/no-img-element
      ? <img src={shown} alt="Current selection" />
      : <a className="text-link" href={shown} target="_blank" rel="noreferrer">Open current PDF</a>)}
  </div>
}

export default function AdminPortfolioForm({ project, categories }: { project?: Portfolio; categories: string[] }) {
  const router = useRouter()
  const [status, setStatus] = useState('')
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)
  const workflow = projectWorkflow(project?.id, project?.methodologyWorkflow)
  const [workflowEnabled, setWorkflowEnabled] = useState(Boolean(workflow))

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const native = event.nativeEvent as SubmitEvent
    const visibility = (native.submitter as HTMLButtonElement | null)?.value || 'draft'
    const form = new FormData(event.currentTarget)
    form.set('visibility', visibility)
    setStatus('Saving project…')
    setFailed(false)
    setPending(true)
    try {
      for (const name of ['coverImageUrl', 'methodologyImage', 'pdfAttachmentUrl'] as const) {
        const key = `${name}File`
        const file = form.get(key)
        form.delete(key)
        if (!(file instanceof File) || !file.size) continue
        const body = new FormData()
        body.set('file', file)
        body.set('prefix', 'portfolio')
        const response = await fetch('/api/upload', { method: 'POST', body })
        const result = await response.json()
        if (!response.ok || !result.url) throw new Error(result.error || 'Upload failed.')
        form.set(name, result.url)
      }
      const id = await savePortfolio(form, project?.id)
      const destination = `/admin/portfolio?edit=${encodeURIComponent(id)}`
      if (!project) router.replace(destination)
      router.refresh()
      setStatus(visibility === 'published' ? 'Project published.' : 'Draft saved.')
    } catch (error) {
      setFailed(true)
      setStatus(error instanceof Error ? error.message : 'Could not save the project.')
    } finally {
      setPending(false)
    }
  }

  return <form className="cms-form project-cms-form" onSubmit={submit}>
    <fieldset>
      <legend>Project overview</legend>
      <label>Project title<input name="projectName" required maxLength={240} defaultValue={project?.projectName} /></label>
      <label>Category<input name="category" list="project-category-options" required maxLength={100} defaultValue={project?.category} /></label>
      <datalist id="project-category-options">{categories.map((name) => <option key={name} value={name} />)}</datalist>
      <label>Short summary <small>Shown on Home, the project directory and the case study introduction.</small><textarea name="summary" rows={3} maxLength={700} defaultValue={project?.summary ?? ''} /></label>
      <div className="project-cms-pair">
        <label>Your role<input name="role" maxLength={180} defaultValue={project?.role ?? ''} /></label>
        <label>Project period<input name="period" maxLength={100} defaultValue={project?.period ?? ''} placeholder="e.g. Feb–May 2026" /></label>
      </div>
    </fieldset>
    <fieldset>
      <legend>Cover artwork</legend>
      <MediaField key={project?.coverImageUrl} name="coverImageUrl" label="Cover image URL" initial={project?.coverImageUrl} fallback={project && projectArtwork(project.id)} />
      <label>Cover alt text<input name="coverAlt" maxLength={300} defaultValue={project?.coverAlt ?? ''} /></label>
      <label>Cover caption<input name="coverCaption" maxLength={350} defaultValue={project?.coverCaption ?? ''} /></label>
    </fieldset>
    <fieldset>
      <legend>Case study</legend>
      <p className="project-cms-hint">The timeline shows the sections that have content. Add the research question, methodology and results before publishing.</p>
      <label>Research question / challenge<textarea name="problemStatement" rows={5} maxLength={12000} defaultValue={project?.problemStatement} /></label>
      <label>Methodology <small>Appears under The approach on the public project page.</small><textarea name="methodology" rows={6} maxLength={12000} defaultValue={project?.methodology} /></label>
      <MediaField key={project?.methodologyImage} name="methodologyImage" label="Methodology exhibit URL" initial={project?.methodologyImage} />
      <label>Methodology exhibit alt text<input name="methodologyAlt" maxLength={300} defaultValue={project?.methodologyAlt ?? ''} /></label>
      <div className="cms-workflow-fields">
        <input type="hidden" name="workflowConfigured" value="1" />
        <label className="project-cms-check"><input name="workflowEnabled" type="checkbox" checked={workflowEnabled} onChange={(event) => setWorkflowEnabled(event.target.checked)} /> Show a workflow diagram</label>
        <div className="cms-workflow-fields" hidden={!workflowEnabled}>
          <p className="project-cms-hint">The diagram appears below the methodology when there is no exhibit image.</p>
          <label>Diagram title<input name="workflowTitle" maxLength={120} required={workflowEnabled} defaultValue={workflow?.title} /></label>
          <label>Input<input name="workflowInput" maxLength={160} required={workflowEnabled} defaultValue={workflow?.input} /></label>
          <label>Steps <small>One step per line.</small><textarea name="workflowSteps" rows={3} maxLength={1000} required={workflowEnabled} defaultValue={workflow?.steps.join('\n')} /></label>
          <label>Outcome<input name="workflowOutput" maxLength={160} required={workflowEnabled} defaultValue={workflow?.output} /></label>
        </div>
      </div>
      <label>Results & outcomes<textarea name="keyResults" rows={6} maxLength={12000} defaultValue={project?.keyResults} /></label>
      <label>Key takeaways <small>One takeaway per line.</small><textarea name="takeaways" rows={4} maxLength={2000} defaultValue={project?.takeaways ?? ''} /></label>
    </fieldset>
    <fieldset>
      <legend>Report & placement</legend>
      <MediaField key={project?.pdfAttachmentUrl} name="pdfAttachmentUrl" label="Report PDF URL" initial={project?.pdfAttachmentUrl} />
      <label>Report button label<input name="reportLabel" maxLength={100} placeholder="Open report (PDF)" defaultValue={project?.reportLabel ?? ''} /></label>
      <label className="project-cms-check"><input name="featured" type="checkbox" defaultChecked={project?.featured} /> Prioritize this project in featured work</label>
      <p className="project-cms-hint">Featured projects are considered first on Home and Projects & Research. Drafts stay out of both.</p>
    </fieldset>
    <div className="project-cms-actions">
      <button className="button project-cms-secondary" type="submit" value="draft" disabled={pending}>Save as draft</button>
      <button className="button button-dark" type="submit" value="published" disabled={pending}>{project?.published ? 'Update published project' : 'Publish project'}</button>
      {project && <Link href={`/portfolio/${project.id}?preview=1`} prefetch={false} target="_blank" className="text-link">Preview saved project</Link>}
      <p role={failed ? 'alert' : 'status'} className={failed ? 'text-red-700' : 'text-emerald-800'}>{status}</p>
    </div>
  </form>
}
