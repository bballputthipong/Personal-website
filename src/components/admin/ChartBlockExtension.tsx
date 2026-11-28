'use client'

import { Node, mergeAttributes } from '@tiptap/core'
import { ReactNodeViewRenderer, NodeViewWrapper } from '@tiptap/react'
import { useState, useEffect, useRef } from 'react'
import { Code2, X, Eye, Pencil, ChevronLeft } from 'lucide-react'

// ─── Shared design tokens (injected into every template) ─────────────────────
const BASE_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,400&family=Source+Serif+4:ital,wght@0,300;0,400;0,600;1,300;1,400&family=DM+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #fff; padding: 0; font-family: 'Source Serif 4', Georgia, serif; color: #0f172a; }
  .viz-wrap { padding: 40px 36px; background: transparent; }
  .viz-eyebrow { font-family: 'DM Mono', monospace; font-size: 11px; letter-spacing: 0.22em;
    text-transform: uppercase; color: #1e40af; margin-bottom: 18px; }
  .viz-title { font-family: 'Playfair Display', Georgia, serif; font-size: 26px; font-weight: 700;
    line-height: 1.35; color: #0f172a; margin-bottom: 36px; }
  .viz-caption { font-size: 15px; line-height: 1.75; color: #475569; font-style: italic;
    border-top: 1px solid #e2e8f0; padding-top: 20px; margin-top: 28px; font-family: 'Source Serif 4', serif; }
`

// ─── Template definitions ─────────────────────────────────────────────────────
interface Template {
    id: string
    label: string
    icon: string
    description: string
    height: string
    html: (eyebrow?: string, title?: string) => string
}

const TEMPLATES: Template[] = [
    {
        id: 'line-chart',
        label: 'Line Chart',
        icon: '📈',
        description: 'Time-series line chart via Chart.js',
        height: '580',
        html: (e = 'VISUALIZATION 1', t = 'Title: Edit Me') => `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js"></script>
<style>${BASE_CSS}
  .chart-area { position: relative; width: 100%; height: 340px; margin-bottom: 8px; }
</style></head>
<body><div class="viz-wrap">
  <div class="viz-eyebrow">${e}</div>
  <h2 class="viz-title">${t}</h2>
  <div class="chart-area"><canvas id="c1"></canvas></div>
  <div class="viz-caption">Caption: describe what this chart shows and why it matters.</div>
</div>
<script>
new Chart(document.getElementById('c1'), {
  type: 'line',
  data: {
    labels: ['2019','2020','2021','2022','2023','2024','2025E'],
    datasets: [{
      label: 'Series A',
      data: [100, 95, 110, 130, 160, 210, 260],
      backgroundColor: 'transparent', // removed background fill
      fill: false, tension: 0.3, pointRadius: 4, borderWidth: 2.5
    },{
      label: 'Series B',
      data: [80, 90, 85, 100, 120, 140, 165],
      borderColor: '#0f172a', backgroundColor: 'transparent',
      fill: false, tension: 0.3, borderDash: [6,3], pointRadius: 4, borderWidth: 2
    }]
  },
  options: {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { font: { family: "'DM Mono'" , size: 11 }, color: '#475569', padding: 20 }},
      tooltip: { backgroundColor: 'rgba(15,23,42,0.95)', titleFont: { family: "'DM Mono'", size: 11 },
        bodyFont: { family: "'Source Serif 4'", size: 13 }, padding: 12, cornerRadius: 3 }
    },
    scales: {
      x: { grid: { display: false }, border: { display: false },
           ticks: { font: { family: "'DM Mono'", size: 11 }, color: '#64748b', padding: 10 }},
      y: { border: { display: false }, grid: { color: '#e2e8f0', borderDash: [4,4] },
           ticks: { font: { family: "'DM Mono'", size: 11 }, color: '#94a3b8', padding: 10 }}
    }
  }
});
</script></body></html>`
    },
    {
        id: 'bar-chart',
        label: 'Stacked Bar',
        icon: '📊',
        description: 'Stacked bar chart via Chart.js',
        height: '580',
        html: (e = 'VISUALIZATION 2', t = 'Title: Edit Me') => `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js"></script>
<style>${BASE_CSS}
  .chart-area { position: relative; width: 100%; height: 340px; margin-bottom: 8px; }
</style></head>
<body><div class="viz-wrap">
  <div class="viz-eyebrow">${e}</div>
  <h2 class="viz-title">${t}</h2>
  <div class="chart-area"><canvas id="c2"></canvas></div>
  <div class="viz-caption">Caption: describe what this chart shows and why it matters.</div>
</div>
<script>
new Chart(document.getElementById('c2'), {
  type: 'bar',
  data: {
    labels: ['2020','2021','2022','2023','2024','2025E'],
    datasets: [
      { label: 'Category A', data: [200,320,450,600,720,850], backgroundColor: '#0f172a', borderWidth: 0, barPercentage: 0.65 },
      { label: 'Category B', data: [180,290,400,520,640,780], backgroundColor: '#1e40af', borderWidth: 0, barPercentage: 0.65 },
      { label: 'Category C', data: [100,150,200,280,340,420], backgroundColor: '#3b82f6', borderWidth: 0, barPercentage: 0.65 }
    ]
  },
  options: {
    responsive: true, maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top', labels: { font: { family: "'DM Mono'", size: 11 }, color: '#475569', padding: 20, boxWidth: 18, boxHeight: 11 }},
      tooltip: { backgroundColor: 'rgba(15,23,42,0.95)', mode: 'index', intersect: false,
        titleFont: { family: "'DM Mono'", size: 11 }, bodyFont: { family: "'Source Serif 4'", size: 13 }, padding: 12, cornerRadius: 3 }
    },
    scales: {
      x: { stacked: true, grid: { display: false }, border: { display: false },
           ticks: { font: { family: "'DM Mono'", size: 11 }, color: '#64748b', padding: 10 }},
      y: { stacked: true, border: { display: false }, grid: { color: '#e2e8f0', borderDash: [4,4] },
           ticks: { font: { family: "'DM Mono'", size: 11 }, color: '#94a3b8', padding: 10 }}
    }
  }
});
</script></body></html>`
    },
    {
        id: 'data-table',
        label: 'Data Table',
        icon: '🗂️',
        description: 'Styled comparison data table',
        height: '480',
        html: (e = 'TABLE 1', t = 'Title: Edit Me') => `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<style>${BASE_CSS}
  .tbl { width: 100%; border-collapse: collapse; margin-bottom: 8px; }
  .tbl th { font-family: 'DM Mono', monospace; font-size: 11px; letter-spacing: 0.1em;
    text-transform: uppercase; color: #475569; padding: 10px 14px;
    border-bottom: 2px solid #0f172a; text-align: left; background: #fff; }
  .tbl td { font-family: 'Source Serif 4', serif; font-size: 15px; color: #0f172a;
    padding: 12px 14px; border-bottom: 1px solid #e2e8f0; }
  .tbl tr:hover td { background: #f8fafc; }
  .tbl td.num { font-family: 'DM Mono', monospace; font-size: 13px; text-align: right; }
  .tbl th.num { text-align: right; }
  .badge { display:inline-block; font-family:'DM Mono',monospace; font-size:10px;
    padding:2px 8px; border-radius:2px; letter-spacing:0.05em; font-weight:500; }
  .badge.up { background:#dcfce7; color:#166534; }
  .badge.dn { background:#fee2e2; color:#991b1b; }
  .badge.neu { background:#f1f5f9; color:#475569; }
</style></head>
<body><div class="viz-wrap">
  <div class="viz-eyebrow">${e}</div>
  <h2 class="viz-title">${t}</h2>
  <table class="tbl">
    <thead>
      <tr><th>Country</th><th>Indicator</th><th class="num">Value</th><th class="num">YoY</th><th>Trend</th></tr>
    </thead>
    <tbody>
      <tr><td>United States</td><td>GDP Growth</td><td class="num">2.8%</td><td class="num">+0.4pp</td><td><span class="badge up">↑ Rising</span></td></tr>
      <tr><td>China</td><td>GDP Growth</td><td class="num">4.9%</td><td class="num">-0.7pp</td><td><span class="badge dn">↓ Slowing</span></td></tr>
      <tr><td>Euro Area</td><td>GDP Growth</td><td class="num">0.9%</td><td class="num">+0.2pp</td><td><span class="badge neu">→ Stable</span></td></tr>
      <tr><td>Japan</td><td>GDP Growth</td><td class="num">1.2%</td><td class="num">+0.5pp</td><td><span class="badge up">↑ Rising</span></td></tr>
      <tr><td>India</td><td>GDP Growth</td><td class="num">6.8%</td><td class="num">+0.1pp</td><td><span class="badge up">↑ Rising</span></td></tr>
    </tbody>
  </table>
  <div class="viz-caption">Source: World Bank, IMF World Economic Outlook 2025. Edit rows above to match your data.</div>
</div></body></html>`
    },
    {
        id: 'stat-cards',
        label: 'KPI / Stat Cards',
        icon: '📋',
        description: 'Key metrics highlight cards',
        height: '300',
        html: (e = 'KEY METRICS', t = 'Title: Edit Me') => `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<style>${BASE_CSS}
  .stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 16px; margin-bottom: 8px; }
  .stat-card { padding: 20px 16px; border: 1px solid #e2e8f0; position: relative; }
  .stat-card::before { content:''; position:absolute; top:0; left:0; width:3px; height:100%; background:#1e40af; }
  .stat-label { font-family: 'DM Mono', monospace; font-size: 10px; letter-spacing: 0.15em;
    text-transform: uppercase; color: #475569; margin-bottom: 10px; }
  .stat-value { font-family: 'Playfair Display', serif; font-size: 32px; font-weight: 700;
    color: #0f172a; line-height: 1; margin-bottom: 6px; }
  .stat-delta { font-family: 'DM Mono', monospace; font-size: 11px; }
  .stat-delta.pos { color: #16a34a; }
  .stat-delta.neg { color: #dc2626; }
</style></head>
<body><div class="viz-wrap">
  <div class="viz-eyebrow">${e}</div>
  <h2 class="viz-title">${t}</h2>
  <div class="stat-grid">
    <div class="stat-card">
      <div class="stat-label">Global Trade Vol.</div>
      <div class="stat-value">-3.2<span style="font-size:18px">%</span></div>
      <div class="stat-delta neg">▼ vs. +3.1% in 2023</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Interventions</div>
      <div class="stat-value">3,<span style="font-size:22px">800</span></div>
      <div class="stat-delta neg">▲ +27% YoY</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Countries Affected</div>
      <div class="stat-value">142</div>
      <div class="stat-delta pos">▲ All G20 members</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Tariff Rate Avg</div>
      <div class="stat-value">18<span style="font-size:18px">%</span></div>
      <div class="stat-delta neg">▲ from 6% (2018)</div>
    </div>
  </div>
  <div class="viz-caption">Edit the four stat cards above. Adjust label, value, and delta text to match your data.</div>
</div></body></html>`
    },
    {
        id: 'comparison',
        label: 'Comparison',
        icon: '⚖️',
        description: 'Side-by-side comparison block',
        height: '420',
        html: (e = 'COMPARISON', t = 'Title: Edit Me') => `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<style>${BASE_CSS}
  .cmp-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0; margin-bottom: 8px; border: 1px solid #e2e8f0; }
  .cmp-col { padding: 24px 22px; }
  .cmp-col:first-child { border-right: 1px solid #e2e8f0; }
  .cmp-head { font-family: 'DM Mono', monospace; font-size: 11px; letter-spacing: 0.15em;
    text-transform: uppercase; color: #fff; background: #0f172a;
    padding: 8px 14px; margin: -24px -22px 20px; font-weight: 500; }
  .cmp-col:last-child .cmp-head { background: #1e40af; }
  .cmp-row { display: flex; justify-content: space-between; align-items: baseline;
    padding: 10px 0; border-bottom: 1px solid #f1f5f9; gap: 12px; }
  .cmp-row:last-child { border-bottom: none; }
  .cmp-metric { font-family: 'DM Mono', monospace; font-size: 11px; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
  .cmp-val { font-family: 'Playfair Display', serif; font-size: 18px; font-weight: 700; color: #0f172a; }
</style></head>
<body><div class="viz-wrap">
  <div class="viz-eyebrow">${e}</div>
  <h2 class="viz-title">${t}</h2>
  <div class="cmp-grid">
    <div class="cmp-col">
      <div class="cmp-head">Scenario A — Baseline</div>
      <div class="cmp-row"><span class="cmp-metric">GDP Growth</span><span class="cmp-val">2.8%</span></div>
      <div class="cmp-row"><span class="cmp-metric">Inflation</span><span class="cmp-val">3.1%</span></div>
      <div class="cmp-row"><span class="cmp-metric">Unemployment</span><span class="cmp-val">4.2%</span></div>
      <div class="cmp-row"><span class="cmp-metric">Trade Balance</span><span class="cmp-val">-$48B</span></div>
    </div>
    <div class="cmp-col">
      <div class="cmp-head">Scenario B — Stress</div>
      <div class="cmp-row"><span class="cmp-metric">GDP Growth</span><span class="cmp-val">0.4%</span></div>
      <div class="cmp-row"><span class="cmp-metric">Inflation</span><span class="cmp-val">5.7%</span></div>
      <div class="cmp-row"><span class="cmp-metric">Unemployment</span><span class="cmp-val">6.8%</span></div>
      <div class="cmp-row"><span class="cmp-metric">Trade Balance</span><span class="cmp-val">-$91B</span></div>
    </div>
  </div>
  <div class="viz-caption">Edit each metric row. Left = baseline / right = alternative or stress scenario.</div>
</div></body></html>`
    },
    {
        id: 'blank',
        label: 'Blank',
        icon: '📄',
        description: 'Start from scratch with the design system',
        height: '400',
        html: (e = 'VISUALIZATION', t = 'Title') => `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8">
<style>${BASE_CSS}</style></head>
<body><div class="viz-wrap">
  <div class="viz-eyebrow">${e}</div>
  <h2 class="viz-title">${t}</h2>
  <!-- Add your content here -->
  <div style="height:200px; border:1px dashed #e2e8f0; display:flex; align-items:center; justify-content:center;
    color:#94a3b8; font-family:'DM Mono',monospace; font-size:12px; letter-spacing:0.1em;">
    YOUR CONTENT HERE
  </div>
  <div class="viz-caption">Caption / source text here.</div>
</div></body></html>`
    },
]

// ─── TipTap Node ─────────────────────────────────────────────────────────────
export const HtmlBoxExtension = Node.create({
    name: 'htmlBox',
    group: 'block',
    atom: true,

    addAttributes() {
        return {
            html: { default: '' },
            label: { default: 'Visualization' },
            height: { default: '580' },
        }
    },

    parseHTML() {
        return [{ 
            tag: 'div[data-type="html-box"]',
            getAttrs: (dom) => {
                if (typeof dom === 'string') return {}
                return {
                    html: decodeURIComponent(dom.getAttribute('data-html') || ''),
                    label: dom.getAttribute('data-label') || 'Visualization',
                    height: dom.getAttribute('data-height') || '580'
                }
            }
        }]
    },

    renderHTML({ HTMLAttributes }) {
        return ['div', mergeAttributes({
            'data-type': 'html-box',
            'data-html': encodeURIComponent(HTMLAttributes.html || ''),
            'data-label': HTMLAttributes.label,
            'data-height': HTMLAttributes.height || '580',
        })]
    },

    addNodeView() {
        return ReactNodeViewRenderer(HtmlBoxNodeView)
    },
})

// ─── NodeView ─────────────────────────────────────────────────────────────────
function HtmlBoxNodeView({ node, updateAttributes, deleteNode }: any) {
    const hasContent = !!node.attrs.html
    const [step, setStep] = useState<'gallery' | 'edit' | 'preview'>(hasContent ? 'preview' : 'gallery')
    const [html, setHtml] = useState(node.attrs.html || '')
    const [label, setLabel] = useState(node.attrs.label || 'Visualization')
    const [height, setHeight] = useState(node.attrs.height || '580')
    const [eyebrow, setEyebrow] = useState('')
    const [title, setTitle] = useState('')

    // Inject auto-resize script into iframe and always use iframe
    const toIframeSrc = (h: string, id: string): string => {
        const script = `<script>(function(){
  function send(){
    var h=Math.max(document.body.scrollHeight,document.documentElement.scrollHeight,document.body.offsetHeight);
    window.parent.postMessage({type:'iframe-resize',id:'${id}',height:h},'*');}
  window.addEventListener('load',send);
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(send).observe(document.body);
  [200,600,1200,2000].forEach(function(t){setTimeout(send,t);});
}());<\/script>`
        const overrideCss = `<style>body{margin:0!important;padding:0!important;}</style>`
        const t = h.trim().toLowerCase()
        if (t.startsWith('<!doctype') || t.startsWith('<html')) {
            return h
                .replace(/<head>/i, '<head>' + overrideCss)
                .replace(/<\/body>/i, script + '</body>')
        }
        return `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>body{margin:0;padding:0;}</style></head><body>${h}${script}</body></html>`
    }

    const iframeId = useRef(`hb-${Math.random().toString(36).slice(2)}`)
    const frame = useRef<HTMLIFrameElement>(null)
    const [iframeHeight, setIframeHeight] = useState(Number(height) || 300)

    useEffect(() => {
        const handler = (e: MessageEvent) => {
            if (e.source === frame.current?.contentWindow && e.data?.type === 'iframe-resize' && e.data.id === iframeId.current && Number.isFinite(e.data.height) && e.data.height > 20) {
                setIframeHeight(e.data.height)
            }
        }
        window.addEventListener('message', handler)
        return () => window.removeEventListener('message', handler)
    }, [])

    const pickTemplate = (tpl: Template) => {
        const generated = tpl.html(eyebrow || undefined, title || undefined)
        setHtml(generated)
        setLabel(tpl.label)
        setHeight(tpl.height)
        setStep('edit')
    }

    const save = () => {
        updateAttributes({ html, label, height })
        setStep('preview')
    }

    return (
        <NodeViewWrapper>
            <div style={{ border: step !== 'preview' ? '2px solid #007bff' : '1px solid #e2e8f0', borderRadius: 4, margin: '20px 0', overflow: 'hidden', background: '#fff', fontFamily: 'var(--font-dm-sans), sans-serif' }}>

                {/* ── Header bar ── */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', background: step !== 'preview' ? '#eff6ff' : '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        {step === 'edit' && <button type="button" onClick={() => setStep('gallery')} style={{ ...iconBtn, color: '#64748b', fontSize: 11 }}><ChevronLeft size={12} /> Templates</button>}
                        <Code2 size={13} style={{ color: '#64748b' }} />
                        <span style={{ fontSize: 12, fontWeight: 600, color: '#475569' }}>{step === 'gallery' ? 'Choose Template' : step === 'edit' ? label : label}</span>
                    </div>
                    <div style={{ display: 'flex', gap: 4 }}>
                        {step === 'preview' && <button type="button" onClick={() => setStep('edit')} style={{ ...iconBtn, color: '#007bff' }} title="Edit"><Pencil size={13} /></button>}
                        {step === 'edit' && <button type="button" onClick={save} style={{ ...iconBtn, color: '#16a34a', fontSize: 11, fontWeight: 600 }}><Eye size={13} style={{ marginRight: 3 }} /> Preview</button>}
                        <button type="button" onClick={deleteNode} style={{ ...iconBtn, color: '#ef4444' }} title="Delete"><X size={13} /></button>
                    </div>
                </div>

                {/* ── Step 1: Template Gallery ── */}
                {step === 'gallery' && (
                    <div style={{ padding: 20 }}>
                        <p style={{ fontSize: 12, color: '#64748b', marginBottom: 16 }}>
                            All templates use the same design system (fonts, colors, spacing) for a consistent look across the article.
                        </p>
                        {/* Optional eyebrow + title pre-fill */}
                        <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 8, marginBottom: 20 }}>
                            <div>
                                <label style={labelStyle}>Eyebrow</label>
                                <input value={eyebrow} onChange={e => setEyebrow(e.target.value)} placeholder="VISUALIZATION 1" style={inputStyle} onClick={e => e.stopPropagation()} />
                            </div>
                            <div>
                                <label style={labelStyle}>Chart Title</label>
                                <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Your visualization headline..." style={inputStyle} onClick={e => e.stopPropagation()} />
                            </div>
                        </div>
                        {/* Template cards */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                            {TEMPLATES.map(tpl => (
                                <button
                                    key={tpl.id}
                                    type="button"
                                    onClick={() => pickTemplate(tpl)}
                                    style={{
                                        border: '1px solid #e2e8f0', borderRadius: 4, padding: '14px 12px',
                                        textAlign: 'left', background: '#fafafa', cursor: 'pointer',
                                        transition: 'border-color 0.15s',
                                    }}
                                    onMouseEnter={e => (e.currentTarget.style.borderColor = '#007bff')}
                                    onMouseLeave={e => (e.currentTarget.style.borderColor = '#e2e8f0')}
                                >
                                    <div style={{ fontSize: 22, marginBottom: 6 }}>{tpl.icon}</div>
                                    <div style={{ fontSize: 12, fontWeight: 700, color: '#051c2c', marginBottom: 4 }}>{tpl.label}</div>
                                    <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.4 }}>{tpl.description}</div>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* ── Step 2: HTML Editor ── */}
                {step === 'edit' && (
                    <div style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', gap: 12, marginBottom: 10 }}>
                            <div style={{ flex: 1 }}>
                                <label style={labelStyle}>Label</label>
                                <input value={label} onChange={e => setLabel(e.target.value)} style={inputStyle} onClick={e => e.stopPropagation()} />
                            </div>
                            <div>
                                <label style={labelStyle}>Height (px)</label>
                                <input type="number" value={height} onChange={e => setHeight(e.target.value)} style={{ ...inputStyle, width: 90 }} onClick={e => e.stopPropagation()} />
                            </div>
                        </div>
                        <label style={labelStyle}>HTML Source</label>
                        <textarea
                            value={html}
                            onChange={e => setHtml(e.target.value)}
                            rows={14}
                            style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: 4, fontSize: 12, fontFamily: 'monospace', lineHeight: 1.5, resize: 'vertical', boxSizing: 'border-box', color: '#051c2c' }}
                            onClick={e => e.stopPropagation()}
                        />
                        <button type="button" onClick={save} style={{ marginTop: 10, background: '#051c2c', color: '#fff', border: 'none', padding: '8px 20px', fontWeight: 600, fontSize: 12, cursor: 'pointer', borderRadius: 4 }}>
                            Save &amp; Preview
                        </button>
                    </div>
                )}

                {/* ── Step 3: Preview ── */}
                {step === 'preview' && (
                    <iframe
                        ref={frame}
                        key={iframeId.current}
                        srcDoc={toIframeSrc(html, iframeId.current)}
                        sandbox="allow-scripts"
                        style={{ width: '100%', height: iframeHeight, border: 'none', display: 'block', transition: 'height 0.2s ease' }}
                        title={label}
                    />
                )}
            </div>
        </NodeViewWrapper>
    )
}

const labelStyle: React.CSSProperties = { display: 'block', fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#64748b', marginBottom: 5 }
const inputStyle: React.CSSProperties = { width: '100%', padding: '7px 9px', border: '1px solid #cbd5e1', borderRadius: 4, fontSize: 12, color: '#051c2c', background: '#fff', boxSizing: 'border-box' }
const iconBtn: React.CSSProperties = { background: 'none', border: 'none', cursor: 'pointer', padding: '3px 6px', borderRadius: 4, display: 'inline-flex', alignItems: 'center', gap: 3 }
