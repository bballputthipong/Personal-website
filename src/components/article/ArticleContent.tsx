'use client'

import { domToReact, htmlToDOM, type HTMLReactParserOptions, Element } from 'html-react-parser'
import { articleSidebarPlacement } from '@/lib/article-sidebar'
import { structureArticle } from '@/lib/article-outline'
import dynamic from 'next/dynamic'
import ArticleSidebarBox from './ArticleSidebarBox'
import ArticleHtmlEmbed from './ArticleHtmlEmbed'
import { useLayoutEffect, useRef } from 'react'

const ArticleChartBlock = dynamic(() => import('./ArticleChartBlock'))

interface ArticleContentProps {
    rawHtml: string
    className?: string
    structured?: boolean
}

// ── Main parser ───────────────────────────────────────────────────────────────
export default function ArticleContent({ rawHtml, className, structured = false }: ArticleContentProps) {
    const prose = useRef<HTMLDivElement>(null)
    useLayoutEffect(() => {
        const body = prose.current
        const reading = body?.closest('.has-margin-callouts')
        if (!structured || !body || !reading) return

        const notes = Array.from(body.querySelectorAll<HTMLElement>(':scope > .article-callout'))
        const lanes = Array.from(reading.querySelectorAll<HTMLElement>(':scope > .reading-lane')).flatMap((lane) => {
            const panel = lane.firstElementChild
            const sameSide = notes.filter((note) => note.dataset.placement === lane.dataset.side)
            return panel instanceof HTMLElement && sameSide.length ? [{ panel, notes: sameSide }] : []
        })
        if (!lanes.length) return

        const fadeDistance = 96
        const fadedOpacity = .28
        let frame = 0

        function updateFade() {
            frame = 0
            const fades = lanes.map(({ panel, notes }) => {
                const rail = panel.getBoundingClientRect()
                let distance = fadeDistance
                for (const note of notes) {
                    const box = note.getBoundingClientRect()
                    if (box.left >= rail.right || box.right <= rail.left) continue
                    const gap = Math.max(0, box.top - rail.bottom, rail.top - box.bottom)
                    distance = Math.min(distance, gap)
                }

                const fraction = distance / fadeDistance
                const eased = fraction * fraction * (3 - 2 * fraction)
                return { panel, value: (fadedOpacity + (1 - fadedOpacity) * eased).toFixed(3) }
            })
            for (const { panel, value } of fades) {
                if (panel.style.getPropertyValue('--reading-rail-opacity') !== value) {
                    panel.style.setProperty('--reading-rail-opacity', value)
                }
            }
        }

        function scheduleFade() {
            if (!frame) frame = requestAnimationFrame(updateFade)
        }

        updateFade()
        window.addEventListener('scroll', scheduleFade, { passive: true, capture: true })
        window.addEventListener('resize', scheduleFade, { passive: true })
        const observer = new ResizeObserver(scheduleFade)
        observer.observe(body)
        for (const note of notes) observer.observe(note)
        for (const { panel } of lanes) observer.observe(panel)
        return () => {
            observer.disconnect()
            window.removeEventListener('scroll', scheduleFade, true)
            window.removeEventListener('resize', scheduleFade)
            cancelAnimationFrame(frame)
            for (const { panel } of lanes) panel.style.removeProperty('--reading-rail-opacity')
        }
    }, [rawHtml, structured])

    const nodes = htmlToDOM(rawHtml || '')
    if (structured) structureArticle(nodes)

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
                    return <div className="w-full my-8 overflow-hidden">
                        <ArticleHtmlEmbed rawHtml={rawHtml} label={label} />
                    </div>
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
                    const placement = structured && nodes.includes(domNode) ? articleSidebarPlacement(domNode.attribs['data-placement']) : 'inline'
                    return <ArticleSidebarBox label={label} title={title} content={content} placement={placement} />
                } catch {
                    return <div className="text-red-500 text-sm p-4 border border-red-200">[Sidebar block render error]</div>
                }
            }
        }
    }

    return (
        <div className={className} ref={prose}>
            {domToReact(nodes, options)}
        </div>
    )
}
