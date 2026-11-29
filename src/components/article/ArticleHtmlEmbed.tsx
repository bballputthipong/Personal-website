'use client'

import { Element, htmlToDOM } from 'html-react-parser'
import { useEffect, useId, useRef, useState } from 'react'

function intrinsicPixels(value = '') {
    const numeric = /^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?(?:px)?$/i
    if (!numeric.test(value.trim())) return undefined
    const size = Number.parseFloat(value)
    return Number.isFinite(size) && size > 0 ? size : undefined
}

function responsiveSvg(rawHtml: string) {
    // Only standalone SVGs use a fixed aspect ratio. HTML charts manage their own layout.
    const opening = /^\s*(?:(?:<\?[\s\S]*?\?>|<!--[\s\S]*?-->)\s*)*<svg(?=[\s/>])/i.exec(rawHtml)
    if (!opening) return null
    const roots = htmlToDOM(rawHtml).filter((node) =>
        node.type !== 'comment' && node.type !== 'directive' && (node.type !== 'text' || node.data.trim() !== ''),
    )
    const svg = roots[0]
    if (roots.length !== 1 || !(svg instanceof Element) || svg.name !== 'svg') return null

    const viewBox = svg.attribs.viewbox ?? svg.attribs.viewBox
    const [x, y, width, height, ...extra] = viewBox?.trim().split(/[\s,]+/).map(Number) ?? []
    if (viewBox !== undefined) {
        return !extra.length && [x, y, width, height].every(Number.isFinite) && width > 0 && height > 0
            ? { svg: rawHtml, width, height }
            : null
    }

    const originalWidth = intrinsicPixels(svg.attribs.width)
    const originalHeight = intrinsicPixels(svg.attribs.height)
    if (originalWidth === undefined || originalHeight === undefined) return null

    // Add a coordinate system without reserializing the SVG and altering its paths, IDs or namespaces.
    const insert = opening[0].length
    const markup = rawHtml.slice(0, insert) + ` viewBox="0 0 ${originalWidth} ${originalHeight}"` + rawHtml.slice(insert)
    return { svg: markup, width: originalWidth, height: originalHeight }
}

export default function ArticleHtmlEmbed({ rawHtml, label, initialHeight = 1000 }: {
    rawHtml: string
    label: string
    initialHeight?: number
}) {
    const layout = responsiveSvg(rawHtml)
    if (!layout) return <AutoSizingHtml rawHtml={rawHtml} label={label} initialHeight={initialHeight} />

    const srcDoc = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>
        html,body { margin: 0; padding: 0; }
        body > svg { display: block; width: 100% !important; height: auto !important; }
    </style></head><body>${layout.svg}</body></html>`

    return <iframe
        srcDoc={srcDoc}
        sandbox="allow-scripts"
        title={label}
        scrolling="no"
        style={{ width: '100%', height: 'auto', aspectRatio: `${layout.width} / ${layout.height}`, border: 'none', display: 'block' }}
    />
}

function AutoSizingHtml({ rawHtml, label, initialHeight }: { rawHtml: string; label: string; initialHeight: number }) {
    const reactId = useId()
    const safeId = reactId.replace(/:/g, '')
    const [height, setHeight] = useState(initialHeight)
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

    return <iframe
        ref={frame}
        id={safeId}
        srcDoc={srcDoc}
        sandbox="allow-scripts"
        style={{ width: '100%', height, border: 'none', display: 'block', transition: 'height 0.2s ease' }}
        title={label}
        scrolling="no"
    />
}
