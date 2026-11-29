'use client'

import { Node, mergeAttributes } from '@tiptap/core'
import { ReactNodeViewRenderer, NodeViewWrapper, type NodeViewProps } from '@tiptap/react'
import { useState } from 'react'
import { articleSidebarPlacement, articleSidebarPlacements } from '@/lib/article-sidebar'
import ArticleSidebarBox from '@/components/article/ArticleSidebarBox'
import { X, Pencil, Eye } from 'lucide-react'

// ─── TipTap Node ─────────────────────────────────────────────────────────────
export const SidebarBoxExtension = Node.create({
    name: 'sidebarBox',
    group: 'block',
    atom: true,

    addAttributes() {
        return {
            label:   { default: 'Sidebar' },
            title:   { default: 'About the research' },
            content: { default: '' },
            placement: { default: 'inline' },
        }
    },

    parseHTML() {
        return [{ 
            tag: 'div[data-type="sidebar-box"]',
            getAttrs: (dom) => {
                if (typeof dom === 'string') return {}
                return {
                    label: dom.getAttribute('data-label') || 'Sidebar',
                    title: dom.getAttribute('data-title') || 'About the research',
                    placement: articleSidebarPlacement(dom.getAttribute('data-placement')),
                    content: decodeURIComponent(dom.getAttribute('data-content') || '')
                }
            }
        }]
    },

    renderHTML({ HTMLAttributes }) {
        return ['div', mergeAttributes({
            'data-type':    'sidebar-box',
            'data-label':   HTMLAttributes.label,
            'data-title':   HTMLAttributes.title,
            'data-placement': articleSidebarPlacement(HTMLAttributes.placement),
            'data-content': encodeURIComponent(HTMLAttributes.content || ''),
        })]
    },

    addNodeView() {
        return ReactNodeViewRenderer(SidebarBoxNodeView)
    },
})

// ─── NodeView (Admin preview) ─────────────────────────────────────────────────
function SidebarBoxNodeView({ node, updateAttributes, deleteNode }: NodeViewProps) {
    const [isEditing, setIsEditing] = useState(!node.attrs.content)
    const [label,   setLabel]   = useState(node.attrs.label   || 'Sidebar')
    const [title,   setTitle]   = useState(node.attrs.title   || 'About the research')
    const [content, setContent] = useState(node.attrs.content || '')
    const [placement, setPlacement] = useState(articleSidebarPlacement(node.attrs.placement))

    const save = () => {
        updateAttributes({ label, title, content, placement })
        setIsEditing(false)
    }

    return (
        <NodeViewWrapper contentEditable={false}>
            <div style={{
                border: isEditing ? '2px solid #007bff' : '1px solid #ddd',
                borderRadius: 4,
                margin: '20px 0',
                background: '#f0f0f0',
                fontFamily: 'var(--font-dm-sans), sans-serif',
                overflow: 'hidden',
            }}>
                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', borderBottom: '1px solid #e2e8f0', background: isEditing ? '#eff6ff' : '#f0f0f0' }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#475569' }}>Sidebar · {articleSidebarPlacements.find((option) => option.value === placement)?.label}</span>
                    <div style={{ display: 'flex', gap: 4 }}>
                        {!isEditing && (
                            <button type="button" onClick={() => setIsEditing(true)} style={iconBtn} aria-label="Edit sidebar" title="Edit sidebar">
                                <Pencil size={13} style={{ color: '#007bff' }} />
                            </button>
                        )}
                        {isEditing && (
                            <button type="button" onClick={save} style={{ ...iconBtn, fontSize: 11, fontWeight: 600, color: '#16a34a' }}>
                                <Eye size={13} style={{ marginRight: 3 }} /> Preview
                            </button>
                        )}
                        <button type="button" onClick={deleteNode} style={iconBtn} aria-label="Delete sidebar" title="Delete sidebar">
                            <X size={13} style={{ color: '#ef4444' }} />
                        </button>
                    </div>
                </div>

                {/* Edit mode */}
                {isEditing ? (
                    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 10 }}>
                            <div>
                                <label style={labelStyle}>Label (top-left)</label>
                                <input value={label} onChange={e => setLabel(e.target.value)}
                                    placeholder="Sidebar" style={inputStyle} onClick={e => e.stopPropagation()} />
                            </div>
                            <div>
                                <label style={labelStyle}>Title</label>
                                <input value={title} onChange={e => setTitle(e.target.value)}
                                    placeholder="About the research" style={inputStyle} onClick={e => e.stopPropagation()} />
                            </div>
                        </div>
                        <label>
                            <span style={labelStyle}>Placement on desktop</span>
                            <select value={placement} onChange={e => setPlacement(articleSidebarPlacement(e.target.value))} style={inputStyle}>
                                {articleSidebarPlacements.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                            </select>
                            <span className="cms-field-hint">Margin notes sit beside the text on wide screens and inside the article on mobile. Place the box between paragraphs to use a margin.</span>
                        </label>
                        <div>
                            <label style={labelStyle}>Content (HTML supported)</label>
                            <textarea
                                value={content}
                                onChange={e => setContent(e.target.value)}
                                rows={6}
                                placeholder="<p><strong>Your content here.</strong> Write the body text that appears when expanded.</p>"
                                style={{ width: '100%', padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 4, fontSize: 13, fontFamily: 'monospace', lineHeight: 1.5, resize: 'vertical', boxSizing: 'border-box', color: '#051c2c' }}
                                onClick={e => e.stopPropagation()}
                            />
                        </div>
                        <button type="button" onClick={save} style={{ background: '#051c2c', color: '#fff', border: 'none', padding: '8px 20px', fontWeight: 600, fontSize: 12, cursor: 'pointer', borderRadius: 4, alignSelf: 'flex-start' }}>
                            Save &amp; Preview
                        </button>
                    </div>
                ) : (
                    /* Preview mode */
                    <div className="cms-sidebar-block-preview">
                        <ArticleSidebarBox label={label} title={title} content={content} placement="inline" />
                    </div>
                )}
            </div>
        </NodeViewWrapper>
    )
}

const labelStyle: React.CSSProperties = { display: 'block', fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#64748b', marginBottom: 4 }
const inputStyle: React.CSSProperties = { width: '100%', padding: '7px 9px', border: '1px solid #cbd5e1', borderRadius: 4, fontSize: 13, color: '#051c2c', background: '#fff', boxSizing: 'border-box' }
const iconBtn: React.CSSProperties = { background: 'none', border: 'none', cursor: 'pointer', padding: '3px 6px', borderRadius: 4, display: 'inline-flex', alignItems: 'center', gap: 3 }
