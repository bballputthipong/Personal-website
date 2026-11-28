import { Element, type DOMNode } from 'html-react-parser'

export type ArticleHeading = { id: string; title: string; level: number }

function label(node: DOMNode): string {
  if (node.type === 'text') return node.data
  return node instanceof Element ? (node.children as DOMNode[]).map(label).join('') : ''
}

export function structureArticle(nodes: DOMNode[]): ArticleHeading[] {
  const headings: { node: Element; level: number; title: string }[] = []
  const usedIds = new Set<string>()

  function visit(list: DOMNode[]) {
    for (const node of list) {
      if (!(node instanceof Element)) continue
      const level = /^h([1-6])$/.exec(node.name)
      if (level) headings.push({ node, level: Number(level[1]), title: label(node).replace(/\s+/g, ' ').trim() })
      else if (node.attribs.id) usedIds.add(node.attribs.id)
      visit(node.children as DOMNode[])
    }
  }

  visit(nodes)
  if (headings.length === 0) return []
  const shallowest = Math.min(...headings.map(({ level }) => level))
  let previous = 1
  return headings.flatMap(({ node, level, title }) => {
    const normalized = Math.min(6, level - shallowest + 2, previous + 1)
    previous = normalized
    node.name = `h${normalized}`
    if (!title) return []
    const slug = node.attribs.id || ('section-' + (title.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 75) || 'heading'))
    let id = slug
    let number = 2
    while (usedIds.has(id)) id = `${slug}-${number++}`
    usedIds.add(id)
    node.attribs.id = id
    return [{ id, title, level: normalized }]
  })
}
