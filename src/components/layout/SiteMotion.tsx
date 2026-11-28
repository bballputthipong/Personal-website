'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

export default function SiteMotion() {
  const pathname = usePathname()
  const previousPath = useRef(pathname)

  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    if (pathname.startsWith('/admin')) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reducedMotion.matches) return

    const animation = document.querySelector('#main-content')?.animate(
      [{ opacity: 0.85 }, { opacity: 1 }],
      { duration: 320, easing: 'cubic-bezier(.22,.75,.25,1)' },
    )
    if (!animation) return
    const syncPreference = () => { if (reducedMotion.matches) animation.cancel() }
    reducedMotion.addEventListener('change', syncPreference)
    return () => {
      reducedMotion.removeEventListener('change', syncPreference)
      animation.cancel()
    }
  }, [pathname])

  return null
}
