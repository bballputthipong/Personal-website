'use client'

import { useState, useTransition } from 'react'
import { ExternalLink } from 'lucide-react'
import { saveAboutProfile } from '@/app/actions/about'
import { aboutProfileDefaults } from '@/lib/about-profile'
import { aboutImageTypes, AboutFilePicker, uploadAboutFile } from './AboutFields'

export type AboutProfile = typeof aboutProfileDefaults & { intro: string }

export default function AboutProfileEditor({ initial }: { initial: AboutProfile }) {
  const [profile, setProfile] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [pending, startTransition] = useTransition()
  const [uploading, setUploading] = useState<'portrait' | 'resume' | null>(null)
  const [message, setMessage] = useState<{ text: string; error?: boolean }>()
  const changed = Object.keys(profile).some((key) => profile[key as keyof AboutProfile] !== saved[key as keyof AboutProfile])
  const locked = pending || !!uploading

  function update(key: keyof AboutProfile, value: string) {
    setProfile((current) => ({ ...current, [key]: value }))
    setMessage(undefined)
  }

  async function upload(key: 'portrait' | 'resume', file: File) {
    setUploading(key)
    setMessage(undefined)
    try {
      update(key, await uploadAboutFile(file))
      setMessage({ text: 'File ready. Save profile to update the About page.' })
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : 'Upload failed. Try again.', error: true })
    } finally { setUploading(null) }
  }

  const portrait = profile.portrait.trim() || aboutProfileDefaults.portrait
  const resume = profile.resume.trim() || aboutProfileDefaults.resume

  return <form className="cms-form about-profile-form" onSubmit={(event) => {
    event.preventDefault()
    startTransition(async () => {
      try {
        const result = await saveAboutProfile(profile)
        if (result.error) { setMessage({ text: result.error, error: true }); return }
        const next = { intro: profile.intro.trim(), bio: profile.bio.trim(), portrait, resume }
        setProfile(next)
        setSaved(next)
        setMessage({ text: 'Profile saved. The About page is up to date.' })
      } catch { setMessage({ text: 'Could not save the profile. Your edits are still here. Try again.', error: true }) }
    })
  }}>
    <div className="about-section-header"><div><h2>Profile</h2><p>Update the introduction, bio, portrait and résumé visitors see.</p></div></div>
    <div className="about-profile-columns">
      <div className="about-profile-copy-fields">
        <label>Introduction <span className="cms-field-hint">Displayed under your name.</span>
          <textarea rows={3} required maxLength={800} value={profile.intro} disabled={pending} onChange={(event) => update('intro', event.target.value)} />
        </label>
        <label>Bio <span className="cms-field-hint">Displayed in the Profile section below the portrait.</span>
          <textarea rows={7} value={profile.bio} disabled={pending} onChange={(event) => update('bio', event.target.value)} />
        </label>
      </div>
      <div className="about-profile-media">
        <section aria-labelledby="manage-portrait">
          <h3 id="manage-portrait">Portrait</h3>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="about-cms-portrait" src={portrait} alt="About portrait preview" />
          <div className="about-cms-actions">
            <AboutFilePicker label={uploading === 'portrait' ? 'Uploading…' : 'Change portrait'} accept={aboutImageTypes} disabled={locked} onPick={(file) => void upload('portrait', file)} />
            {portrait !== aboutProfileDefaults.portrait && <button type="button" className="text-link" disabled={locked} onClick={() => update('portrait', aboutProfileDefaults.portrait)}>Use default</button>}
          </div>
          <details className="about-field-disclosure"><summary>Image URL</summary><label>Portrait URL
            <input value={profile.portrait} disabled={locked} onChange={(event) => update('portrait', event.target.value)} />
          </label></details>
        </section>
        <section aria-labelledby="manage-resume">
          <h3 id="manage-resume">Résumé</h3>
          <div className="about-cms-actions">
            <AboutFilePicker label={uploading === 'resume' ? 'Uploading…' : 'Upload PDF'} accept="application/pdf" disabled={locked} onPick={(file) => void upload('resume', file)} />
            <a className="text-link" href={/^\/(?!\/)|^https:\/\//i.test(resume) ? resume : undefined} target="_blank" rel="noreferrer">View PDF <ExternalLink size={14} aria-hidden="true" /></a>
          </div>
          <details className="about-field-disclosure"><summary>PDF link</summary><label>Résumé URL
            <input value={profile.resume} disabled={locked} onChange={(event) => update('resume', event.target.value)} />
          </label></details>
        </section>
      </div>
    </div>
    <footer className="about-cms-actions about-section-footer">
      <button className="button button-dark" disabled={locked || !changed}>{pending ? 'Saving…' : 'Save profile'}</button>
      {message && <p role={message.error ? 'alert' : 'status'} data-error={!!message.error}>{message.text}</p>}
    </footer>
  </form>
}
