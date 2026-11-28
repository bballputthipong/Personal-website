export const goldProjectId = 'ec48e985-4320-4244-be43-d00120c0f335'

type MethodologyWorkflow = { title: string; input: string; steps: string[]; output: string }

const goldWorkflow: MethodologyWorkflow = {
  title: 'Modeling workflow', input: 'Cross-market data',
  steps: ['Supervised models', 'Unsupervised models', 'Anomaly detection'],
  output: 'Market forecasting and risk monitoring',
}

export function projectWorkflow(id: string | undefined, saved: string | null | undefined): MethodologyWorkflow | null {
  if (saved === '') return null
  if (saved) {
    try {
      const workflow = JSON.parse(saved) as Partial<MethodologyWorkflow> | null
      if (workflow && typeof workflow.title === 'string' && typeof workflow.input === 'string' &&
          typeof workflow.output === 'string' && Array.isArray(workflow.steps) && workflow.steps.every((step) => typeof step === 'string')) return workflow as MethodologyWorkflow
    } catch { return null }
  }
  return id === goldProjectId ? goldWorkflow : null
}

const artwork: Readonly<Record<string, string>> = {
  'f1b64212-1875-4abb-b55f-f28873201e48': '/editorial/project-stock-volatility.webp',
  '07ed0a19-93a0-4599-8ad1-8d57c74379fa': '/editorial/project-finfluencers.webp',
  'preview-market-dashboard': '/editorial/preview-market-dashboard.webp',
  'preview-service-blueprint': '/editorial/preview-service-blueprint.webp',
}

export function projectArtwork(id: string) {
  return Object.hasOwn(artwork, id) ? artwork[id] : undefined
}

export function projectCategoryLabel(id: string, category: string) {
  return id.startsWith('preview-') ? `${category} · Sample project` : category
}

export function prioritizeProjects<T extends { id: string; featured: boolean }>(projects: T[]) {
  return [...projects].sort((a, b) => Number(b.featured) - Number(a.featured) ||
    Number(a.id.startsWith('preview-')) - Number(b.id.startsWith('preview-')))
}
