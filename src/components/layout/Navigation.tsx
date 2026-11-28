'use client'

import { ChevronDown, Menu, Search, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { sectorHref, sectorLabel, type Sector } from '@/lib/editorial-taxonomy'

const links = [
  { href: '/', label: 'Home' },
  { href: '/insights', label: 'Insights' },
  { href: '/portfolio', label: 'Projects & Research' },
  { href: '/about', label: 'About' },
  { href: '/life', label: 'Life' },
]
type HeaderPanel = 'menu' | 'search'

function SectorLinks({ sectors, close }: { sectors: Sector[]; close: () => void }) {
  return (
    <div className="sector-links">
      {sectors.map(({ name, sections }) => (
        <div className="sector-group" key={name}>
          <Link href={sectorHref(name)} prefetch={false} onClick={close} className="sector-group-title">{sectorLabel(name)}</Link>
          {sections.map((section) => <Link key={section.name} href={sectorHref(name, section.name)} prefetch={false} onClick={close}>{section.name}</Link>)}
        </div>
      ))}
    </div>
  )
}

export default function Navigation({ sectors }: { sectors: Sector[] }) {
  const pathname = usePathname()
  const [drawer, setDrawer] = useState<{ kind: HeaderPanel; open: boolean }>({ kind: 'menu', open: false })
  const panel = drawer.open ? drawer.kind : null
  const [topics, setTopics] = useState<'hover' | 'click' | null>(null)
  const panelId = 'site-header-panel'
  const topicsId = 'site-insight-sectors'
  const toggle = useRef<HTMLButtonElement>(null)
  const searchToggle = useRef<HTMLButtonElement>(null)
  const menuToggle = useRef<HTMLButtonElement>(null)
  const searchField = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (panel === 'search') searchField.current?.focus({ preventScroll: true })
  }, [panel])

  function setPanel(next: HeaderPanel | null) {
    setDrawer((current) => next ? { kind: next, open: true } : current.open ? { ...current, open: false } : current)
  }

  function close() {
    setPanel(null)
    setTopics(null)
  }

  const isCurrent = (href: string) => pathname === href || (href !== '/' && pathname.startsWith(`${href}/`))

  if (pathname.startsWith('/admin')) return null

  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key !== 'Escape') return
      if (topics) toggle.current?.focus()
      else if (panel === 'search') searchToggle.current?.focus()
      else if (panel === 'menu') menuToggle.current?.focus()
      close()
    }}>
      <div className="shell masthead">
        <Link href="/" className="brand" onClick={close}>
          <span className="brand-mark" aria-hidden="true">P<span>.</span></span>
          <span>Putthipong S.</span>
        </Link>
        <nav aria-label="Main navigation" className="desktop-nav">
          {links.map(({ href, label }) => {
            const hasSectors = href === '/insights' && sectors.length > 0
            return (
              <div key={href} className={`nav-item${hasSectors ? ' nav-item-sectors' : ''}`} onPointerEnter={(event) => {
                if (hasSectors && event.pointerType === 'mouse' && !panel) setTopics((current) => current ?? 'hover')
              }} onPointerLeave={() => {
                if (hasSectors) setTopics((current) => current === 'hover' ? null : current)
              }} onBlur={(event) => {
                if (hasSectors && !event.currentTarget.contains(event.relatedTarget)) setTopics(null)
              }}>
                <Link href={href} aria-current={isCurrent(href) ? 'page' : undefined} onClick={close}>{label}</Link>
                {hasSectors && <>
                  <button ref={toggle} className="topic-toggle" type="button" aria-label="Insight sectors" aria-controls={topicsId} aria-expanded={Boolean(topics)} onClick={() => {
                    setPanel(null)
                    setTopics(topics === 'click' ? null : 'click')
                  }}>
                    <ChevronDown size={16} />
                  </button>
                  <div id={topicsId} className="topic-menu" data-open={Boolean(topics)} inert={!topics}>
                    <div className="shell sector-dropdown">
                      <div className="sector-dropdown-bar"><p className="kicker">Explore by sector</p><Link href="/insights" className="text-link" onClick={close}>All insights</Link></div>
                      <SectorLinks sectors={sectors} close={close} />
                    </div>
                  </div>
                </>}
              </div>
            )
          })}
        </nav>
        <div className="masthead-actions">
          <button ref={searchToggle} className="icon-button" type="button" aria-label={panel === 'search' ? 'Close search' : 'Search insights'} aria-controls={panelId} aria-expanded={panel === 'search'} onClick={() => {
            setTopics(null)
            setPanel(panel === 'search' ? null : 'search')
          }}>
            {panel === 'search' ? <X size={23} /> : <Search size={22} />}
          </button>
          <Link href="/contact" className="header-contact" onClick={close}>Get in touch</Link>
          <button ref={menuToggle} className="icon-button mobile-toggle" type="button" aria-label={panel === 'menu' ? 'Close menu' : 'Open menu'} aria-controls={panelId} aria-expanded={panel === 'menu'} onClick={() => {
            setTopics(null)
            setPanel(panel === 'menu' ? null : 'menu')
          }}>
            {panel === 'menu' ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
      <div className="header-panel" id={panelId} data-open={drawer.open} inert={!drawer.open}>
        {drawer.kind === 'menu' && (
          <nav aria-label="Mobile navigation" className="shell mobile-nav">
            {links.map(({ href, label }) => <Link key={href} href={href} onClick={close} aria-current={isCurrent(href) ? 'page' : undefined}>{label}</Link>)}
            <Link href="/contact" onClick={close}>Get in touch</Link>
            {sectors.length > 0 && <details className="mobile-sectors">
              <summary>Explore by sector</summary>
              <SectorLinks sectors={sectors} close={close} />
            </details>}
          </nav>
        )}
        {drawer.kind === 'search' && (
          <form action="/insights" className="shell site-search">
            <label htmlFor="site-query">Search insights</label>
            <div>
              <input ref={searchField} id="site-query" name="q" type="search" placeholder="Search by title, topic or keyword" required />
              <button className="button button-dark">Search</button>
            </div>
          </form>
        )}
      </div>
    </header>
  )
}
