'use client'

import { useCallback, useState } from 'react'
import { Download } from 'lucide-react'

interface ArticleDownloadCardProps {
  pdfUrl: string
  title: string
  coverImageUrl?: string
  pdfTitle?: string
  pdfLinkText?: string
  pdfLabel?: string
  coverLayout?: string | null
}

function ReportCover({ src, layout }: { src: string; layout?: string | null }) {
  const [orientation, setOrientation] = useState('portrait')
  const [failed, setFailed] = useState(false)
  const sizeCover = useCallback((image: HTMLImageElement | null) => {
    if (image?.naturalWidth) setOrientation(image.naturalWidth > image.naturalHeight ? 'landscape' : 'portrait')
  }, [])
  if (failed) return null
  return <div className="article-file-art" data-layout={layout === 'portrait' || layout === 'landscape' ? layout : orientation}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={src} alt="" loading="lazy" ref={sizeCover} onLoad={({ currentTarget }) => sizeCover(currentTarget)}
      onError={() => setFailed(true)} />
  </div>
}

export default function ArticleDownloadCard({ pdfUrl, title, coverImageUrl, pdfTitle, pdfLinkText, pdfLabel, coverLayout }: ArticleDownloadCardProps) {
  if (!pdfUrl) return null

  return (
    <aside className="article-file">
      {coverImageUrl && <ReportCover key={coverImageUrl} src={coverImageUrl} layout={coverLayout} />}
      <div>
        <p className="kicker">{pdfLabel || 'Downloads'}</p>
        <p className="article-file-title">{pdfTitle || title}</p>
        <a href={pdfUrl} target="_blank" rel="noopener noreferrer">
          <Download size={17} aria-hidden="true" />{pdfLinkText || 'Open report (PDF)'}
        </a>
      </div>
    </aside>
  )
}
