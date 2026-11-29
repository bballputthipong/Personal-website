import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import type { CSSProperties, ReactNode } from 'react'
import { readSavedCrop, type SavedCrop } from '@/lib/image-crop'
import { editorialLanguage } from '@/lib/editorial-language'
import type { homeDefaults } from '@/lib/home-content'
import { EditorialImage } from './Editorial'

type Hero = Pick<typeof homeDefaults, 'heroTitle' | 'heroIntro' | 'heroImage' | 'heroAlt' | 'heroFocalX' | 'heroFocalY' | 'heroDesktopCrop' | 'heroMobileCrop' | 'heroButton' | 'heroLink'>

function PortraitWindow({ crop, screen, children }: { crop: SavedCrop | null; screen: 'desktop' | 'mobile'; children: ReactNode }) {
  const style = crop ? {
    '--crop-aspect': crop.aspect,
    '--crop-image-width': `${100 / crop.width}%`,
    '--crop-image-height': `${100 / crop.height}%`,
    '--crop-image-left': `${-100 * crop.x / crop.width}%`,
    '--crop-image-top': `${-100 * crop.y / crop.height}%`,
  } as CSSProperties : undefined
  return <div className="front-portrait-window" data-screen={screen} data-cropped={Boolean(crop)} style={style}>
    <div className="front-portrait-source">{children}</div>
  </div>
}

export function HomeHeroStage({ content, previewImage }: { content: Hero; previewImage?: ReactNode }) {
  const preview = previewImage !== undefined
  const focus = {
    '--hero-focus-x': `${Number(content.heroFocalX)}%`,
    '--hero-focus-y': `${Number(content.heroFocalY)}%`,
  } as CSSProperties
  const cta = <>{content.heroButton}<ArrowRight size={16} aria-hidden="true" /></>
  const Heading = preview ? 'h3' : 'h1'

  const desktop = readSavedCrop(content.heroDesktopCrop)
  const mobile = readSavedCrop(content.heroMobileCrop)
  const image = preview ? previewImage : <EditorialImage src={content.heroImage} alt={content.heroAlt}
    sizes="(max-width: 680px) 100vw, (max-width: 1000px) 68vw, 61vw" priority />

  return <div className="front-hero-stage" style={focus}>
    <div className="front-portrait" data-reframed={Boolean(desktop || mobile)}>
      {desktop || mobile ? <>
        <PortraitWindow crop={desktop} screen="desktop">{image}</PortraitWindow>
        <PortraitWindow crop={mobile} screen="mobile">{image}</PortraitWindow>
      </> : image}
    </div>
    <div className="shell front-hero-content">
      <div className="front-intro">
        <Heading className="front-hero-title" id={preview ? undefined : 'home-title'} lang={editorialLanguage(content.heroTitle)}>{content.heroTitle}</Heading>
        <p className="front-deck" lang={editorialLanguage(content.heroIntro)}>{content.heroIntro}</p>
        {preview ? <span className="front-action">{cta}</span> : <Link href={content.heroLink} className="front-action">{cta}</Link>}
      </div>
    </div>
  </div>
}
