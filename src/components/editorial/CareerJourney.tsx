'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import type { CareerSlide } from '@/lib/career-journey'

function CareerImage({ slide }: { slide: CareerSlide }) {
  const [failed, setFailed] = useState(false)
  const source = failed ? '/editorial/strategy-graphic.webp' : slide.image
  return <Image src={source} alt="" fill sizes="(max-width: 767px) 100vw, 75vw"
    unoptimized={!source.startsWith('/') || source.startsWith('/api/')} style={{ objectPosition: `${slide.focalX}% ${slide.focalY}%` }} onError={() => setFailed(true)} />
}

export default function CareerJourney({ slides }: { slides: CareerSlide[] }) {
  const [selection, setSelection] = useState(slides.at(-1)?.id)
  const active = Math.max(0, slides.findIndex(({ id }) => id === selection))
  const base = 'home-career'
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  useEffect(() => {
    const tab = tabs.current[active]
    const rail = tab?.parentElement
    if (rail && tab) {
      const wrapper = rail.getBoundingClientRect(), target = tab.getBoundingClientRect()
      const offset = target.left < wrapper.left ? target.left - wrapper.left : Math.max(0, target.right - wrapper.right)
      if (offset) rail.scrollBy({ left: offset, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    }
  }, [active])
  if (!slides.length) return null

  function choose(index: number, focus = false) {
    setSelection(slides[index].id)
    if (focus) tabs.current[index]?.focus({ preventScroll: true })
  }

  function handleKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const keys: Record<string, number> = { ArrowLeft: (index + slides.length - 1) % slides.length, ArrowRight: (index + 1) % slides.length, Home: 0, End: slides.length - 1 }
    if (!Object.hasOwn(keys, event.key)) return
    event.preventDefault()
    choose(keys[event.key], true)
  }

  return <div className="career-journey">
    <div className="career-milestones" role="tablist" aria-label="Career timeline"
      style={{ '--career-count': slides.length, '--career-reached': active / Math.max(1, slides.length - 1) } as CSSProperties}>
      {slides.map((slide, index) => <button type="button" role="tab" aria-selected={active === index} aria-controls={`${base}-panel-${index}`}
        tabIndex={active === index ? 0 : -1} id={`${base}-tab-${index}`} key={slide.id}
        ref={(element) => { tabs.current[index] = element }} onKeyDown={(event) => handleKey(event, index)} onClick={() => choose(index)}>
        <span>{slide.start}</span><span className="career-dot" /><strong>{slide.company}</strong>
      </button>)}
    </div>
    <div className="career-deck" style={{ '--career-count': slides.length } as CSSProperties}>
      {slides.map((slide, index) => {
        const selected = index === active
        const style = { '--career-offset': index > active ? index - 1 : index, '--career-shift': index > active ? '100%' : '0%' } as CSSProperties
        return <div key={slide.id} className="career-panel" data-active={selected} style={style}>
          <div className="career-photo"><CareerImage key={slide.image} slide={slide} /></div>
          <div className="career-gradient" />
          <div className="career-panel-copy" id={`${base}-panel-${index}`} role="tabpanel" aria-labelledby={`${base}-tab-${index}`} aria-hidden={!selected}>
            <p className="career-period">{slide.period}</p><h3>{slide.company}</h3><p className="career-title">{slide.title}</p><p className="career-description">{slide.description}</p>
          </div>
          {!selected && <button type="button" className="career-strip" onClick={() => choose(index, true)} aria-label={`Open ${slide.company}`}><span>{slide.company}</span></button>}
        </div>
      })}
    </div>
  </div>
}
