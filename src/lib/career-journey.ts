import { htmlToDOM, Element, type DOMNode } from 'html-react-parser'

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function careerStart(period: string) {
  const match = /(?:(Jan\w*|Feb\w*|Mar\w*|Apr\w*|May|Jun\w*|Jul\w*|Aug\w*|Sep\w*|Oct\w*|Nov\w*|Dec\w*)\.?\s+)?\b(\d{4})\b/i.exec(period)
  if (!match) return { rank: 0, label: period }
  const month = months.findIndex((name) => name.toLowerCase() === match[1]?.slice(0, 3).toLowerCase())
  return { rank: Number(match[2]) * 12 + month + 1, label: month < 0 ? match[2] : `${months[month]} ${match[2]}` }
}

function summary(html: string) {
  function text(node: DOMNode): string {
    if (node.type === 'text') return node.data
    return node instanceof Element ? (node.children as DOMNode[]).map(text).join('') : ''
  }
  const nodes = htmlToDOM(html)
  const paragraphs = nodes.filter((node) => node instanceof Element && (node.name === 'p' || node.name === 'div'))
    .map(text).map((line) => line.replace(/\s+/g, ' ').trim())
  const candidate = paragraphs.find((line) => line.length > 75) || nodes.map(text).join(' ').replace(/\s+/g, ' ').trim()
  return candidate.length > 220 ? candidate.slice(0, 217).replace(/\s+\S*$/, '') + '…' : candidate
}

export type CareerSlide = {
  id: string; company: string; title: string; period: string; start: string; description: string;
  image: string; focalX: number; focalY: number
}

const fallbacks = ['/editorial/career-lines.webp', '/editorial/career-forms.webp', '/editorial/strategy-graphic.webp']

export function careerSlides(entries: { id: string; type: string; title: string; company: string; year: string; description: string; sortOrder: number; journeyImage: string | null; journeyFocalX: number; journeyFocalY: number }[]): CareerSlide[] {
  return entries.filter(({ type }) => type === 'work')
    .map((entry) => ({ ...entry, start: careerStart(entry.year) }))
    .sort((a, b) => a.start.rank - b.start.rank || b.sortOrder - a.sortOrder || a.id.localeCompare(b.id))
    .slice(-5)
    .map((entry, index) => ({
      id: entry.id, company: entry.company || entry.title, title: entry.title.trim(), period: entry.year.replace(/\bcurrent\b/gi, 'Present'), start: entry.start.label,
      description: summary(entry.description), image: entry.journeyImage || fallbacks[index % fallbacks.length],
      focalX: entry.journeyFocalX, focalY: entry.journeyFocalY,
    }))
}
