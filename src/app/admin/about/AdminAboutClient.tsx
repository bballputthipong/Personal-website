'use client'

import { useState, useTransition } from 'react'
import type { Achievement, CareerEntry } from '@prisma/client'
import { ArrowDown, ArrowUp, Pencil, Plus } from 'lucide-react'
import { saveAboutOrder, type AboutRecordKind } from '@/app/actions/about'
import AboutProfileEditor, { type AboutProfile } from './AboutProfileEditor'
import AboutRecordEditor, { type AboutEntry } from './AboutRecordEditor'
import './about-cms.css'

const sections = {
  profile: { label: 'Profile' },
  work: { label: 'Work experience', add: 'Add role', hint: 'Manage roles and the order they appear on your About page.' },
  education: { label: 'Education', add: 'Add education', hint: 'Manage degrees, programmes and study details.' },
  achievement: { label: 'Achievements', add: 'Add achievement', hint: 'Manage awards, competition results and research recognition.' },
}
type Section = keyof typeof sections

export default function AdminAboutClient({ career, achievements, profile }: {
  career: CareerEntry[]; achievements: Achievement[]; profile: AboutProfile
}) {
  const [section, setSection] = useState<Section>('profile')
  const [editor, setEditor] = useState<{ kind: AboutRecordKind; entry?: AboutEntry }>()
  const [order, setOrder] = useState<string[] | null>(null)
  const [message, setMessage] = useState<{ text: string; error?: boolean }>()
  const [pending, startTransition] = useTransition()
  const records = {
    work: career.filter(({ type }) => type === 'work'),
    education: career.filter(({ type }) => type === 'education'),
    achievement: achievements,
  }
  const current = section === 'profile' ? null : sections[section]
  const entries: AboutEntry[] = section === 'profile' ? [] : records[section]
  const items = order ? [...entries].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)) : entries

  function move(index: number, offset: number) {
    if (!order) return
    const next = [...order]
    const [id] = next.splice(index, 1)
    next.splice(index + offset, 0, id)
    setOrder(next)
  }

  function saveOrder(kind: AboutRecordKind, ids: string[]) {
    startTransition(async () => {
      try {
        const result = await saveAboutOrder(kind, ids)
        setOrder(null)
        setMessage(result.error ? { text: result.error, error: true } : { text: 'Order saved.' })
      } catch { setMessage({ text: 'Could not save the order. Try again.', error: true }) }
    })
  }

  return <div className="about-cms">
    <nav className="about-cms-sections" aria-label="About settings">
      {(Object.keys(sections) as Section[]).map((key) => <button key={key} type="button" aria-pressed={key === section} disabled={pending}
        onClick={() => { if (key !== section) { setOrder(null); setMessage(undefined); setSection(key) } }}>
        {sections[key].label}{key !== 'profile' && <span>{records[key].length}</span>}
      </button>)}
    </nav>
    <div hidden={section !== 'profile'}><AboutProfileEditor initial={profile} /></div>
    {section !== 'profile' && current && <section className="about-cms-list" aria-labelledby="about-records-heading">
      <header className="about-section-header">
        <div><h2 id="about-records-heading">{current.label}</h2><p>{current.hint}</p></div>
        <div className="about-cms-actions">
          {order ? <>
            <button className="button button-dark" type="button" disabled={pending || entries.every(({ id }, index) => order[index] === id)} onClick={() => saveOrder(section, order)}>{pending ? 'Saving…' : 'Save order'}</button>
            <button className="button cms-secondary" type="button" disabled={pending} onClick={() => setOrder(null)}>Cancel</button>
          </> : <>
            {entries.length > 1 && <button className="button cms-secondary" type="button" onClick={() => { setMessage(undefined); setOrder(entries.map(({ id }) => id)) }}>Reorder</button>}
            <button className="button button-dark" type="button" onClick={() => { setMessage(undefined); setEditor({ kind: section }) }}><Plus size={17} aria-hidden="true" /> {current.add}</button>
          </>}
        </div>
      </header>
      {message && <p className="about-list-status" role={message.error ? 'alert' : 'status'} data-error={!!message.error}>{message.text}</p>}
      {items.length > 0 ? <ul>
        {items.map((entry, index) => <li key={entry.id}>
          <div>
            <h3>{entry.title.trim()}</h3>
            <p>{['company' in entry ? entry.company : '', entry.year].filter(Boolean).join(' · ')}</p>
          </div>
          <div className="about-cms-actions">
            {order ? <>
              <button type="button" className="button cms-secondary about-reorder-button" aria-label={`Move ${entry.title.trim()} up`} disabled={pending || index === 0} onClick={() => move(index, -1)}><ArrowUp size={17} aria-hidden="true" /></button>
              <button type="button" className="button cms-secondary about-reorder-button" aria-label={`Move ${entry.title.trim()} down`} disabled={pending || index === items.length - 1} onClick={() => move(index, 1)}><ArrowDown size={17} aria-hidden="true" /></button>
            </> : <button type="button" className="button cms-secondary" aria-label={`Edit ${entry.title.trim()}`} onClick={() => {
              setMessage(undefined); setEditor({ kind: section, entry })
            }}><Pencil size={15} aria-hidden="true" /> Edit</button>}
          </div>
        </li>)}
      </ul> : <p className="about-list-status">No entries yet.</p>}
    </section>}
    {editor && <AboutRecordEditor {...editor} organizations={[...new Set(career.map(({ company }) => company).filter(Boolean))]}
      onClose={() => setEditor(undefined)} onSaved={(text) => setMessage({ text })} />}
  </div>
}
