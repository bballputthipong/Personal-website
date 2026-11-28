import type { ReactNode } from 'react'
import { EditorialImage } from './Editorial'

type Props = {
  children: ReactNode
  cover?: string | null
  coverAlt?: string
  visual?: ReactNode
  className: string
}

export default function EditorialMasthead({ children, cover, coverAlt = '', visual, className }: Props) {
  const hasArtwork = Boolean(cover || visual)
  return <header className={`editorial-masthead ${className}${hasArtwork ? ' insight-masthead-image' : ''}`}>
    {hasArtwork && <div className="insight-cover">
      {cover ? <EditorialImage src={cover} alt={coverAlt} sizes="100vw" priority /> : visual}
    </div>}
    <div className="shell insight-masthead-grid">{children}</div>
  </header>
}
