export type Sector = { name: string; sections: { name: string }[] }

const lifeNames = new Set(['The Bookshelf', 'The Physical', 'The Culture', 'The Studio', 'The Journal', 'LIFE'])
const sectorOrder = ['BUSINESS STRATEGY', 'MARKETS', 'TECH & AI', 'ECONOMICS', 'POLITICS', 'SELF IMPROVEMENT', 'WORLD']

export function insightSectors(taxonomy: Sector[]) {
  const order = (name: string) => {
    const index = sectorOrder.indexOf(name.toUpperCase())
    return index < 0 ? sectorOrder.length : index
  }
  return taxonomy.filter(({ name }) => !lifeNames.has(name))
    .sort((a, b) => order(a.name) - order(b.name) || a.name.localeCompare(b.name))
}

export function sectorLabel(name: string) {
  if (/^[A-Z &]+$/.test(name)) return name.toLowerCase().replace(/\b[a-z]/g, (initial) => initial.toUpperCase()).replace(/\bAi\b/g, 'AI')
  return name
}

export function sectorHref(category?: string, section?: string, query?: string, page?: number) {
  const params = new URLSearchParams()
  if (category) params.set('category', category)
  if (section) params.set('section', section)
  if (query) params.set('q', query)
  if (page && page > 1) params.set('page', String(page))
  return params.size ? `/insights?${params}` : '/insights'
}
