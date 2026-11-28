'use client'

import { domToReact, htmlToDOM, type HTMLReactParserOptions, Element } from 'html-react-parser'
import { structureArticle } from '@/lib/article-outline'
import dynamic from 'next/dynamic'
import ArticleSidebarBox from './ArticleSidebarBox'
import { useState, useEffect, useRef, useId } from 'react'

const ArticleChartBlock = dynamic(() => import('./ArticleChartBlock'))

interface ArticleContentProps {
    rawHtml: string
    className?: string
    structured?: boolean
}

// ── Auto-sizing iframe with styled wrapper ────────────────────────────────────
function AutoIframe({ rawHtml, label }: { rawHtml: string; label: string }) {
    const reactId = useId()
    const safeId = reactId.replace(/:/g, '')
    const [height, setHeight] = useState(1000) // Start tall to allow natural rendering
    const frame = useRef<HTMLIFrameElement>(null)

    // Inject resize script
    const srcDoc = (() => {
        const script = `<script>(function(){
  var id = "${safeId}";
  function send(){
    var body = document.body;
    var html = document.documentElement;
    var h = 0;
    var children = body.children;
    for (var i = 0; i < children.length; i++) {
        var el = children[i];
        if (el.tagName !== 'SCRIPT' && el.tagName !== 'STYLE') {
            var r = el.getBoundingClientRect();
            h = Math.max(h, Math.ceil(r.bottom + window.pageYOffset));
        }
    }
    if (h < 50) h = Math.max(body.scrollHeight, html.scrollHeight);
    if (h > 10) {
        window.parent.postMessage({type:'iframe-resize', id:id, height:h}, '*');
    }
  }
  window.addEventListener('message', function(e) {
    if (e.data === 'ping-' + id) send();
  });
  window.addEventListener('load', send);
  if(typeof ResizeObserver !== 'undefined'){
    new ResizeObserver(send).observe(document.body);
  }
  var intervals = [50, 150, 300, 500, 800, 1200, 1800, 2500, 4000, 6000];
  intervals.forEach(function(t){ setTimeout(send, t); });
}());<\/script>`
        const overrideCss = `<style>
            * { box-sizing: border-box; }
            html, body { 
                margin: 0; padding: 0; 
                min-height: 100%;
                width: 100% !important;
            }
            body { 
                display: block; 
                position: relative; 
                overflow-x: hidden;
            }
            /* Allow charts to define their own height while staying responsive in width */
            img, video, canvas, svg { 
                max-width: 100% !important; 
            }
            div, table { max-width: 100% !important; }
        </style>`
        if (!rawHtml) return ''
        const t = rawHtml.trim().toLowerCase()
        const meta = `<meta name="viewport" content="width=device-width, initial-scale=1">`
        if (t.startsWith('<!doctype') || t.startsWith('<html')) {
            return rawHtml
                .replace(/<head>/i, '<head>' + meta + overrideCss)
                .replace(/<\/body>/i, script + '</body>')
        }
        return `<!DOCTYPE html><html><head><meta charset="UTF-8">${meta}${overrideCss}</head><body>${rawHtml}${script}</body></html>`
    })()

    useEffect(() => {
        const handler = (e: MessageEvent) => {
            if (e.source === frame.current?.contentWindow && e.data?.type === 'iframe-resize' && e.data.id === safeId && Number.isFinite(e.data.height) && e.data.height > 10) {
                setHeight(e.data.height + 5);
            }
        }
        window.addEventListener('message', handler)
        
        const pingInterval = setInterval(() => {
            const iframe = document.getElementById(safeId) as HTMLIFrameElement;
            if (iframe?.contentWindow) {
                iframe.contentWindow.postMessage('ping-' + safeId, '*')
            }
        }, 300);

        const timeout = setTimeout(() => clearInterval(pingInterval), 5000);

        return () => {
            window.removeEventListener('message', handler)
            clearInterval(pingInterval)
            clearTimeout(timeout)
        }
    }, [safeId])

    return (
        <div className="w-full my-8 overflow-hidden">
            <iframe
                ref={frame}
                id={safeId}
                srcDoc={srcDoc}
                sandbox="allow-scripts"
                style={{ 
                    width: '100%', 
                    height, 
                    border: 'none', 
                    display: 'block',
                    transition: 'height 0.2s ease' 
                }}
                title={label}
                scrolling="no"
            />
        </div>
    )
}

// ── Main parser ───────────────────────────────────────────────────────────────
export default function ArticleContent({ rawHtml, className, structured = false }: ArticleContentProps) {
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

            // Sidebar collapsible boxes
            if (type === 'sidebar-box') {
                try {
                    const label   = domNode.attribs['data-label']   || 'Sidebar'
                    const title   = domNode.attribs['data-title']   || ''
                    const content = decodeURIComponent(domNode.attribs['data-content'] || '')
                    return <ArticleSidebarBox label={label} title={title} content={content} />
                } catch {
                    return <div className="text-red-500 text-sm p-4 border border-red-200">[Sidebar block render error]</div>
                }
            }
        }
    }

    const nodes = htmlToDOM(rawHtml || '')
    if (structured) structureArticle(nodes)

    return (
        <div className={className}>
            {domToReact(nodes, options)}
        </div>
    )
}
