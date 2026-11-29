export const articleSidebarPlacements = [
  { value: 'inline', label: 'Inline' },
  { value: 'left', label: 'Left margin' },
  { value: 'right', label: 'Right margin' },
] as const

export type ArticleSidebarPlacement = typeof articleSidebarPlacements[number]['value']

export function articleSidebarPlacement(value: unknown): ArticleSidebarPlacement {
  return value === 'left' || value === 'right' ? value : 'inline'
}
