'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function LegacyProjectLink({ ids }: { ids: string[] }) {
  const router = useRouter()
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (ids.includes(id)) router.replace(`/portfolio/${encodeURIComponent(id)}`)
  }, [ids, router])
  return null
}
