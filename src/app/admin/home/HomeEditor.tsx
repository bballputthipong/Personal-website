'use client'

import { useState, useTransition } from 'react'
import { ArrowUpRight, BookOpen, FileText, Image as ImageIcon, LayoutTemplate, Monitor, Smartphone, Star, Upload } from 'lucide-react'
import { saveHome } from '@/app/actions/home'
import { ImageCropDialog } from '@/components/admin/ImageCropDialog'
import { CropImageInput } from '@/components/admin/CropImageInput'
import { readSavedCrop } from '@/lib/image-crop'
import { HomeHeroStage } from '@/components/editorial/HomeHeroStage'
import { sectorHref, sectorLabel } from '@/lib/editorial-taxonomy'
import { heroFocalFields, homeDefaults, homeFields, homeLifeCards, insightSectorIntroKeys } from '@/lib/home-content'

type HomeContent = typeof homeDefaults
type TextKey = keyof typeof homeFields
type LifeImageKey = (typeof homeLifeCards)[number]['imageKey']
type HeroCropKey = 'heroDesktopCrop' | 'heroMobileCrop'
type ImageKey = 'heroImage' | LifeImageKey
type Article = { id: string; title: string; category: string; coverImageUrl: string | null; executiveSummary: string }
type Illustration = { title: string; image: string }

const tabs = [
  { key: 'hero', name: 'Hero', Icon: Monitor },
  { key: 'sections', name: 'Home sections', Icon: LayoutTemplate },
  { key: 'headings', name: 'Page headings', Icon: FileText },
  { key: 'sectors', name: 'Insight sectors', Icon: BookOpen },
  { key: 'life', name: 'Life images', Icon: ImageIcon },
  { key: 'featured', name: 'Featured insight', Icon: Star },
] as const

const headings = [
  { name: 'Insights', route: '/insights', title: 'insightsPageTitle', intro: 'insightsPageIntro' },
  { name: 'Projects & Research', route: '/portfolio', title: 'portfolioPageTitle', intro: 'portfolioPageIntro', label: 'Selected work' },
  { name: 'Life', route: '/life', title: 'lifePageTitle', intro: 'lifePageIntro' },
  { name: 'About', route: '/about', intro: 'aboutPageIntro', label: 'About' },
  { name: 'Contact', route: '/contact', title: 'contactPageTitle', intro: 'contactPageIntro', label: 'Contact' },
] as const
const sectors = Object.entries(insightSectorIntroKeys)
const viewOptions = [{ name: 'Desktop', Icon: Monitor }, { name: 'Mobile', Icon: Smartphone }, { name: 'Original photo', Icon: ImageIcon }] as const

type Tab = (typeof tabs)[number]['key']

function PreviewImage({ src, alt = '' }: { src?: string | null; alt?: string }) {
  const [failed, setFailed] = useState(false)
  const safe = src && (/^\/(?![/\\])/.test(src) && !src.includes('\\') || /^(https:\/\/|blob:)/i.test(src))
  if (!safe || failed) return <span className="studio-empty-media"><ImageIcon size={22} aria-hidden="true" /> {src ? 'Image unavailable' : 'No image'}</span>
  // A native image can preview a local upload before the server returns its URL.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} onError={() => setFailed(true)} />
}

export function HomeEditor({ content, version, articles, portrait, experience, project }: {
  content: HomeContent; version: string; articles: Article[]; portrait: string; experience?: Illustration; project?: Illustration
}) {
  const [tab, setTab] = useState<Tab>('hero')
  const [cropFor, setCropFor] = useState<HeroCropKey>()
  const [view, setView] = useState<(typeof viewOptions)[number]['name']>('Desktop')
  const [page, setPage] = useState(0)
  const [sector, setSector] = useState(0)
  const [lifeImage, setLifeImage] = useState<LifeImageKey>('lifeBookshelfImage')
  const [saved, setSaved] = useState({ content, version })
  const [draft, setDraft] = useState(content)
  const [uploading, setUploading] = useState<{ key: ImageKey; src: string }>()
  const [uploadError, setUploadError] = useState<{ key: ImageKey; text: string }>()
  const [message, setMessage] = useState<{ text: string; error?: boolean }>()
  const [pending, startTransition] = useTransition()
  const dirty = (Object.keys(draft) as (keyof HomeContent)[]).some((key) => draft[key] !== saved.content[key])

  function setField(key: keyof HomeContent, value: string) {
    setDraft((current) => ({
      ...current, [key]: value,
      ...(key === 'heroImage' && value !== current.heroImage ? { heroDesktopCrop: '', heroMobileCrop: '' } : {}),
    }))
    setMessage(undefined)
  }

  async function uploadImage(key: ImageKey, file: File) {
    const src = URL.createObjectURL(file)
    setUploading({ key, src })
    setUploadError(undefined)
    try {
      const body = new FormData()
      body.set('file', file)
      body.set('prefix', 'editorial')
      const response = await fetch('/api/upload', { method: 'POST', body })
      const data = await response.json()
      if (!response.ok || !data.url) throw Error(data.error || 'The image could not be uploaded.')
      setField(key, data.url)
      if (key === 'heroImage') setCropFor(view === 'Mobile' ? 'heroMobileCrop' : 'heroDesktopCrop')
    } catch (error) {
      setUploadError({ key, text: error instanceof Error ? error.message : 'The image could not be uploaded.' })
    } finally {
      setUploading(undefined)
      URL.revokeObjectURL(src)
    }
  }

  function save() {
    if (!dirty || uploading || pending) return
    const payload = new FormData()
    for (const [key, value] of Object.entries(draft)) payload.set(key, value)
    setMessage(undefined)
    startTransition(async () => {
      try {
        const result = await saveHome(payload, saved.version)
        if ('error' in result) { setMessage({ text: result.error, error: true }); return }
        setSaved(result)
        setDraft(result.content)
        setMessage({ text: 'Site content published.' })
      } catch {
        setMessage({ text: 'Could not save. Your edits are still here. Try again.', error: true })
      }
    })
  }

  function field(key: TextKey, multiline = false, label = homeFields[key]) {
    return <label>{label}
      {multiline ? <textarea rows={4} maxLength={800} value={draft[key]} onChange={(event) => setField(key, event.target.value)} /> :
        <input maxLength={800} value={draft[key]} onChange={(event) => setField(key, event.target.value)} />}
    </label>
  }

  function source(key: ImageKey) {
    return uploading?.key === key ? uploading.src : draft[key].trim() || homeDefaults[key]
  }

  function imageControl(key: ImageKey) {
    return <div className="studio-image-control">
      <label className="studio-upload">
        <Upload size={17} aria-hidden="true" /> {uploading?.key === key ? 'Uploading image…' : 'Upload image'}
        {key === 'heroImage' ? <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={Boolean(uploading)}
          onChange={(event) => { const file = event.currentTarget.files?.[0]; if (file) void uploadImage(key, file); event.currentTarget.value = '' }} /> :
          <CropImageInput className="sr-only" disabled={Boolean(uploading)} onPick={([file]) => void uploadImage(key, file)} />}
      </label>
      {draft[key] !== homeDefaults[key] && <button type="button" className="text-link" disabled={Boolean(uploading)} onClick={() => setField(key, homeDefaults[key])}>Restore default image</button>}
      {uploadError?.key === key && <p role="alert" className="studio-error">{uploadError.text}</p>}
      <details className="studio-url"><summary>Use an image URL</summary><input aria-label="Image URL" value={draft[key]} maxLength={800} disabled={Boolean(uploading)} onChange={(event) => setField(key, event.target.value)} /></details>
    </div>
  }

  const chosenPage = headings[page]
  const [sectorName, sectorKey] = sectors[sector]
  const newest = articles[0]
  const featured = articles.find(({ id }) => id === draft.featuredArticle) ?? newest
  const selectedLife = homeLifeCards.find(({ imageKey }) => imageKey === lifeImage)!

  return <form className="cms-form studio-form" onSubmit={(event) => { event.preventDefault(); save() }}>
    <div className="studio-toolbar">
      <p role={message?.error ? 'alert' : 'status'} className={message?.error ? 'studio-error' : undefined}>
        {message?.text ?? (pending ? 'Saving changes…' : uploading ? 'Uploading image…' : dirty ? 'Unsaved changes' : 'Up to date')}
      </p>
      <button className="button button-dark" disabled={pending || Boolean(uploading) || !dirty}>Save site content</button>
    </div>
    <nav className="studio-tabs" aria-label="Site content sections">
      {tabs.map(({ key, name, Icon }) => <button type="button" key={key} aria-pressed={tab === key} onClick={() => setTab(key)}>
        <Icon size={17} aria-hidden="true" /> {name}
      </button>)}
    </nav>
    <fieldset className="studio-panel" disabled={pending} aria-label={tabs.find(({ key }) => key === tab)?.name}>
      {tab === 'hero' && <>
        <header className="studio-section-title"><h2>Hero</h2>
          <div className="studio-view-options" role="group" aria-label="Hero preview view">
            {viewOptions.map(({ name, Icon }) => <button type="button" aria-pressed={view === name} onClick={() => setView(name)} key={name}>
              <Icon size={15} aria-hidden="true" /> {name}
            </button>)}
          </div>
        </header>
        <div className="studio-hero-canvas" data-view={view} aria-label={`${view} hero preview`}>
          {view === 'Original photo' ? <div className="studio-original"><PreviewImage key={source('heroImage')} src={source('heroImage')} alt={draft.heroAlt} /></div> :
            <div className="studio-hero-frame"><HomeHeroStage content={draft} previewImage={<PreviewImage key={source('heroImage')} src={source('heroImage')} alt={draft.heroAlt} />} /></div>}
        </div>
        <div className="studio-columns studio-hero-fields">
          <section className="studio-fields" aria-label="Hero copy">
            <h3>Copy and link</h3>{field('heroTitle')}{field('heroIntro', true)}
            <div className="studio-field-pair">{field('heroButton')}{field('heroLink')}</div>
          </section>
          <section className="studio-fields" aria-label="Hero image settings">
            <h3>Image and crop</h3>{imageControl('heroImage')}
            {field('heroAlt', false, 'Alt text')}
            <div className="studio-crop-options">
              {([{ key: 'heroDesktopCrop', label: 'Desktop', icon: Monitor }, { key: 'heroMobileCrop', label: 'Mobile', icon: Smartphone }] as const).map(({ key, label, icon: Icon }) =>
                <button key={key} type="button" className="button cms-secondary" disabled={Boolean(uploading)} onClick={() => {
                  setView(label)
                  setCropFor(key)
                }}><Icon size={16} aria-hidden="true" /> Crop for {label.toLowerCase()}</button>)}
            </div>
            <p className="studio-hint">Frame each screen separately. You can reopen the original photo to adjust either crop.</p>
            <details className="studio-url"><summary>Fine-tune the original image</summary>
              {(Object.keys(heroFocalFields) as (keyof typeof heroFocalFields)[]).map((key) => <label className="studio-range" key={key}>
                <span>{heroFocalFields[key]} <output>{draft[key]}%</output></span>
                <input type="range" min={0} max={100} value={draft[key]} onChange={(event) => setField(key, event.target.value)} />
              </label>)}
            </details>
            <button type="button" className="text-link" onClick={() => {
              setDraft((current) => ({ ...current, heroDesktopCrop: '', heroMobileCrop: '', heroFocalX: homeDefaults.heroFocalX, heroFocalY: homeDefaults.heroFocalY }))
              setMessage(undefined)
            }}>Reset both crops</button>
          </section>
        </div>
      </>}
      {tab === 'sections' && <>
        <header className="studio-section-title"><h2>Home sections</h2></header>
        <div className="studio-section-grid">
          <section>{field('aboutTitle')}{field('aboutIntro', true)}
            <div className="studio-section-sample"><h3>{draft.aboutTitle}</h3><p>{draft.aboutIntro}</p>
              {experience && <div className="studio-section-art"><PreviewImage src={experience.image} key={experience.image} /><strong>{experience.title}</strong></div>}
            </div>
          </section>
          <section>{field('insightsTitle')}
            <div className="studio-section-sample" data-tone="soft"><span>Insights &amp; perspectives</span><h3>{draft.insightsTitle}</h3>
              {featured && <div className="studio-section-art"><PreviewImage src={featured.coverImageUrl} key={featured.id} /><strong>{featured.title}</strong></div>}
            </div>
          </section>
          <section>{field('projectsTitle')}
            <div className="studio-section-sample"><span>Projects &amp; research</span><h3>{draft.projectsTitle}</h3>
              {project && <div className="studio-section-art"><PreviewImage src={project.image} key={project.image} /><strong>{project.title}</strong></div>}
            </div>
          </section>
          <section>{field('contactPageTitle')}{field('contactPageIntro', true)}
            <div className="studio-section-sample" data-tone="soft"><span>Get in touch</span><h3>{draft.contactPageTitle}</h3><p>{draft.contactPageIntro}</p></div>
          </section>
        </div>
      </>}
      {tab === 'headings' && <>
        <header className="studio-section-title"><h2>Page headings</h2><a href={chosenPage.route} target="_blank" rel="noreferrer" className="text-link">Open page <ArrowUpRight size={15} /></a></header>
        <div className="studio-columns">
          <div className="studio-fields"><label>Page<select value={page} onChange={(event) => setPage(Number(event.target.value))}>
            {headings.map(({ name }, index) => <option key={name} value={index}>{name}</option>)}</select></label>
            {'title' in chosenPage && field(chosenPage.title)}{field(chosenPage.intro, true)}
          </div>
          <div className="studio-heading-sample" data-dark={'label' in chosenPage}>
            <div>{'label' in chosenPage && <p className="kicker">{chosenPage.label}</p>}
              <h3>{'title' in chosenPage ? draft[chosenPage.title] : 'Putthipong Sakunyangyuncharoen'}</h3><p>{draft[chosenPage.intro]}</p>
            </div>
            {chosenPage.name === 'About' && <PreviewImage key={portrait} src={portrait} />}
          </div>
        </div>
      </>}
      {tab === 'sectors' && <>
        <header className="studio-section-title"><h2>Insight sectors</h2><a href={sectorHref(sectorName)} target="_blank" rel="noreferrer" className="text-link">Open sector <ArrowUpRight size={15} /></a></header>
        <div className="studio-columns">
          <div className="studio-fields"><label>Sector<select value={sector} onChange={(event) => setSector(Number(event.target.value))}>
            {sectors.map(([name], index) => <option key={name} value={index}>{sectorLabel(name)}</option>)}</select></label>
            {field(sectorKey, true, 'Sector introduction')}
          </div>
          <div className="studio-heading-sample"><div><h3>{sectorLabel(sectorName)}</h3><p>{draft[sectorKey]}</p><p className="studio-sector-nav"><span aria-current="page">{sectorLabel(sectorName)}</span> Latest articles</p></div></div>
        </div>
      </>}
      {tab === 'life' && <>
        <header className="studio-section-title"><h2>Life images</h2></header>
        <p className="studio-hint">Select an image in the preview to replace it.</p>
        <div className="studio-life-grid">
          {homeLifeCards.map(({ name, imageKey, detail }) => <button type="button" key={imageKey} data-image={imageKey} aria-pressed={lifeImage === imageKey} onClick={() => setLifeImage(imageKey)}>
            <div className="studio-life-art"><PreviewImage key={source(imageKey)} src={source(imageKey)} /></div>
            <span><strong>{name}</strong><small>{detail}</small></span>
          </button>)}
        </div>
        <h3>{selectedLife.name}</h3>{imageControl(lifeImage)}
      </>}
      {tab === 'featured' && <>
        <header className="studio-section-title"><h2>Featured insight</h2></header>
        <label>First story on the home page<select value={draft.featuredArticle} onChange={(event) => setField('featuredArticle', event.target.value)}>
          <option value="">Newest published story</option>{articles.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
        </select></label>
        {featured ? <article className="studio-feature">
          <div className="studio-feature-art"><PreviewImage key={featured.id} src={featured.coverImageUrl} /></div>
          <div><p className="kicker">{sectorLabel(featured.category)}</p><h3>{featured.title}</h3><p>{featured.executiveSummary}</p>
            <a href={`/insights/${featured.id}`} target="_blank" rel="noreferrer" className="text-link">Open article <ArrowUpRight size={15} /></a>
          </div>
        </article> : <p className="studio-hint">Published articles will appear here.</p>}
      </>}
    </fieldset>
    {cropFor && <ImageCropDialog key={cropFor} title={cropFor === 'heroMobileCrop' ? 'Crop for mobile' : 'Crop for desktop'} src={source('heroImage')}
      initial={readSavedCrop(draft[cropFor])} suggestedRatio={cropFor === 'heroMobileCrop' ? '4:5' : '5:4'} onCancel={() => setCropFor(undefined)}
      onOriginal={() => { setField(cropFor, ''); setCropFor(undefined) }}
      onApply={(crop) => { setField(cropFor, JSON.stringify(crop)); setCropFor(undefined) }} />}
  </form>
}
