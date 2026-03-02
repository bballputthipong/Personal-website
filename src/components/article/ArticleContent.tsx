'use client'

import parse, { HTMLReactParserOptions, Element } from 'html-react-parser'
import ArticleChartBlock from './ArticleChartBlock'
import { useState, useEffect, useRef } from 'react'

interface ArticleContentProps {
    html: string
    className?: string
}

// ── Auto-sizing iframe with styled wrapper ────────────────────────────────────
function AutoIframe({ rawHtml, label }: { rawHtml: string; label: string }) {
    const id = useRef(`ai-${Math.random().toString(36).slice(2)}`)
    const [height, setHeight] = useState(50) // Start small to trigger expansion

    const srcDoc = (() => {
        const script = `<script>(function(){
  var tid=null;
  function send(){
    var body = document.body, html = document.documentElement;
    var h = Math.max(body.scrollHeight, body.offsetHeight, html.clientHeight, html.scrollHeight, html.offsetHeight);
    // Extra check: get distance to last element bottom
    var last = body.lastElementChild;
    if(last) h = Math.max(h, last.getBoundingClientRect().bottom + 16);
    window.parent.postMessage({type:'iframe-resize',id:'${id.current}',height:h},'*');
  }
  function debounced(){clearTimeout(tid);tid=setTimeout(send,100);}
  window.addEventListener('load',send);
  document.addEventListener('DOMContentLoaded',send);
  if(typeof ResizeObserver!=='undefined'){
    new ResizeObserver(debounced).observe(document.body);
  }
  // Multiple check-ins as Chart.js animations or font-load might shift things
  [100,400,800,1500,3000].forEach(function(t){setTimeout(send,t);});
}());<\/script>`

        const viewportMeta = `<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5">`
        const overrideCss = `<style>
          html, body { margin: 0 !important; padding: 0 !important; overflow: hidden !important; height: auto !important; }
          .viz-wrap { box-sizing: border-box; width: 100% !important; max-width: 100vw !important; }
        </style>`

        const t = rawHtml.trim().toLowerCase()
        if (t.startsWith('<!doctype') || t.startsWith('<html')) {
            let out = rawHtml
            if (!out.includes('viewport')) out = out.replace(/<head>/i, '<head>' + viewportMeta)
            out = out.replace(/<head>/i, '<head>' + overrideCss)
            return out.replace(/<\/body>/i, script + '</body>')
        }
        return `<!DOCTYPE html><html><head><meta charset="UTF-8">${viewportMeta}${overrideCss}</head><body>${rawHtml}${script}</body></html>`
    })()

    useEffect(() => {
        const handler = (e: MessageEvent) => {
            if (e.data?.type === 'iframe-resize' && e.data.id === id.current && e.data.height > 20) {
                setHeight(e.data.height)
            }
        }
        window.addEventListener('message', handler)
        return () => window.removeEventListener('message', handler)
    }, [])

    return (
        <div style={{
            margin: '32px 0',
            background: '#fafbfd',
            width: '100%',
            maxWidth: '100%',
            overflow: 'hidden'
        }}>
            <iframe
                key={id.current}
                srcDoc={srcDoc}
                style={{
                    width: '100%',
                    height: height,
                    border: 'none',
                    display: 'block',
                    overflow: 'hidden'
                }}
                title={label}
                scrolling="no"
                referrerPolicy="no-referrer"
            />
        </div>
    )
}

// ── Main parser ───────────────────────────────────────────────────────────────
export default function ArticleContent({ html, className }: ArticleContentProps) {
    const options: HTMLReactParserOptions = {
        replace(domNode) {
            if (!(domNode instanceof Element) || domNode.name !== 'div') return

            const type = domNode.attribs?.['data-type']

            // Legacy recharts chart blocks
            if (type === 'chart-block') {
                try {
                    const chartNumber = domNode.attribs['data-chart-number'] || '1'
                    const headline = domNode.attribs['data-headline'] || ''
                    const subHeadline = domNode.attribs['data-sub-headline'] || ''
                    const chartType = (domNode.attribs['data-chart-type'] || 'line') as 'line' | 'bar' | 'area'
                    const sourceText = domNode.attribs['data-source-text'] || ''
                    const chartData = JSON.parse(decodeURIComponent(domNode.attribs['data-chart-data'] || '[]'))
                    return (
                        <ArticleChartBlock
                            chartNumber={chartNumber}
                            headline={headline}
                            subHeadline={subHeadline}
                            chartData={chartData}
                            sourceText={sourceText}
                            chartType={chartType}
                        />
                    )
                } catch {
                    return <div className="text-red-500 text-sm p-4 border border-red-200">[Chart render error]</div>
                }
            }

            // HTML/CSS boxes — auto-sizing iframe with styled wrapper
            if (type === 'html-box') {
                try {
                    const rawHtml = decodeURIComponent(domNode.attribs['data-html'] || '')
                    const label = domNode.attribs['data-label'] || 'Visualization'
                    return <AutoIframe rawHtml={rawHtml} label={label} />
                } catch {
                    return <div className="text-red-500 text-sm p-4 border border-red-200">[HTML block render error]</div>
                }
            }
        }
    }

    return (
        <div className={className}>
            {parse(html || '', options)}
        </div>
    )
}
