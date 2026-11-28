'use client'

import { useActionState, useState } from 'react'
import { saveHome } from '@/app/actions/home'
import { heroFocalFields, homeDefaults, homeFields, homeLifeCards, insightSectorIntroKeys } from '@/lib/home-content'

type ImageKey = 'heroImage' | (typeof homeLifeCards)[number]['imageKey']

const groups = [
  { title: 'Hero', fields: ['heroTitle', 'heroIntro', 'heroImage', 'heroAlt', 'heroButton', 'heroLink'] },
  { title: 'Home page sections', fields: ['insightsTitle', 'projectsTitle', 'aboutTitle', 'aboutIntro'] },
  { title: 'Page headings', fields: [
    'insightsPageTitle', 'insightsPageIntro', 'portfolioPageTitle', 'portfolioPageIntro',
    'lifePageTitle', 'lifePageIntro', 'aboutPageIntro', 'contactPageTitle', 'contactPageIntro',
  ] },
  { title: 'Insights sector introductions', fields: Object.values(insightSectorIntroKeys) },
] as const

export function HomeEditor({ content, articles }: { content: typeof homeDefaults; articles: { id: string; title: string }[] }) {
  const [state, action, pending] = useActionState(saveHome, null)
  const [images, setImages] = useState<Partial<Record<ImageKey, string>>>({})
  const [uploadError, setUploadError] = useState<{ key: ImageKey; message: string } | null>(null)
  const [uploading, setUploading] = useState<ImageKey | null>(null)

  async function uploadImage(key: ImageKey, file: File) {
    setUploading(key)
    setUploadError(null)
    try {
      const body = new FormData()
      body.set('file', file)
      body.set('prefix', 'editorial')
      const response = await fetch('/api/upload', { method: 'POST', body })
      const data = await response.json()
      if (!response.ok || !data.url) throw new Error(data.error || 'Image upload failed.')
      setImages((current) => ({ ...current, [key]: data.url }))
    } catch (error) {
      setUploadError({ key, message: error instanceof Error ? error.message : 'Image upload failed.' })
    } finally {
      setUploading(null)
    }
  }

  function imageFields(key: ImageKey, label: string, uploadLabel: string) {
    return <div className="grid gap-2" key={key}>
      <label>{label}
        <input name={key} required={key === 'heroImage'} value={images[key] ?? content[key]} maxLength={800}
          disabled={uploading === key} onChange={(event) => {
            const value = event.currentTarget.value
            setImages((current) => ({ ...current, [key]: value }))
          }} />
      </label>
      <label>{uploadLabel}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={Boolean(uploading)} onChange={(event) => {
          const file = event.currentTarget.files?.[0]
          if (file) void uploadImage(key, file)
          event.currentTarget.value = ''
        }} />
      </label>
      {uploading === key && <span role="status">Uploading…</span>}
      {uploadError?.key === key && <span role="alert">{uploadError.message}</span>}
    </div>
  }

  return (
    <form action={action} className="cms-form">
      {groups.map(({ title, fields }) => (
        <fieldset key={title}>
          <legend>{title}</legend>
          {fields.map((key) => key === 'heroImage' ? imageFields(key, homeFields[key], 'Upload hero image') : (
            <label key={key}>{homeFields[key]}
              {key.endsWith('Intro') ? <textarea name={key} required rows={3} maxLength={800} defaultValue={content[key]} /> :
                <input name={key} required maxLength={800} defaultValue={content[key]} />}
            </label>
          ))}
          {title === 'Hero' && (Object.keys(heroFocalFields) as (keyof typeof heroFocalFields)[]).map((key) => (
            <label key={key}>{heroFocalFields[key]} (%)
              <input name={key} type="number" min={0} max={100} step={1} required defaultValue={content[key]} />
            </label>
          ))}
        </fieldset>
      ))}
      <fieldset>
        <legend>Personal Life images</legend>
        <p>These images appear on the home page. Clear an image URL to restore its default.</p>
        {homeLifeCards.map(({ name, imageKey }) => imageFields(imageKey, `${name} image URL`, `Upload ${name} image`))}
      </fieldset>
      <fieldset>
        <legend>Featured insight</legend>
        <label>First story on the home page
          <select name="featuredArticle" defaultValue={content.featuredArticle}>
            <option value="">Newest published story</option>
            {articles.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
          </select>
        </label>
      </fieldset>
      {state?.error && <p role="alert" className="text-red-700">{state.error}</p>}
      {state?.saved && <p role="status" className="text-emerald-800">Site content updated.</p>}
      <button className="button button-dark" disabled={pending || Boolean(uploading)}>{pending ? 'Saving…' : 'Save site content'}</button>
    </form>
  )
}
