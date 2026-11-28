import { EditorialImage } from './Editorial'
import { goldProjectId, projectArtwork } from '@/lib/project-presentation'
import { ChartNoAxesCombined, FlaskConical, Layers3 } from 'lucide-react'


export default function ProjectVisual({ id, category, coverImageUrl, alt = '' }: { id: string; category: string; coverImageUrl?: string | null; alt?: string }) {
  const image = coverImageUrl || projectArtwork(id)
  const Icon = /research|trade/i.test(category) ? FlaskConical : /technology/i.test(category) ? ChartNoAxesCombined : Layers3
  return <div className={`project-visual${id === goldProjectId && !image ? ' project-visual-gold' : ''}`} aria-hidden={alt ? undefined : true}>
    {image ? <EditorialImage src={image} alt={alt} sizes="(max-width: 680px) 90vw, 48vw" /> : id === goldProjectId ? <span className="project-visual-caption">Market forecasting · Concept visual</span> : <Icon size={38} strokeWidth={1.25} />}
  </div>
}
