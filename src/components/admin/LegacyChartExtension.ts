import { Node } from '@tiptap/core'

const attributes = ['chart-number', 'headline', 'sub-headline', 'chart-type', 'source-text', 'chart-data']

export const LegacyChartExtension = Node.create({
  name: 'legacyChart',
  group: 'block',
  atom: true,
  addAttributes() {
    return Object.fromEntries(attributes.map((name) => [`data-${name}`, { default: null }]))
  },
  parseHTML() {
    return [{ tag: 'div[data-type="chart-block"]' }]
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', { ...HTMLAttributes, 'data-type': 'chart-block' }, 'Chart · View in article preview']
  },
})
