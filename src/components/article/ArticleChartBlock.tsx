'use client'

import {
    LineChart, Line, BarChart, Bar, AreaChart, Area,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend,
    ResponsiveContainer
} from 'recharts'

interface ChartBlockProps {
    chartNumber: string
    headline: string
    subHeadline?: string
    chartData: any[]
    sourceText?: string
    chartType?: 'line' | 'bar' | 'area'
}

const COLORS = ['#1a3a5c', '#007bff', '#475569', '#94a3b8']
const STROKE_DASH: Record<number, string> = { 0: '0', 1: '6 3', 2: '2 2', 3: '8 4 2 4' }

export default function ArticleChartBlock({
    chartNumber,
    headline,
    subHeadline,
    chartData,
    sourceText,
    chartType = 'line',
}: ChartBlockProps) {
    if (!chartData || chartData.length === 0) return null

    const keys = Object.keys(chartData[0]).filter(k => k !== 'name' && k !== 'label')
    const xKey = chartData[0].name !== undefined ? 'name' : Object.keys(chartData[0])[0]

    const renderChart = () => {
        if (chartType === 'bar') {
            return (
                <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ border: '1px solid #e2e8f0', borderRadius: 0, fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
                    {keys.map((k, i) => (
                        <Bar key={k} dataKey={k} fill={COLORS[i % COLORS.length]} />
                    ))}
                </BarChart>
            )
        }
        if (chartType === 'area') {
            return (
                <AreaChart data={chartData}>
                    <defs>
                        {keys.map((k, i) => (
                            <linearGradient key={k} id={`grad-${i}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={COLORS[i % COLORS.length]} stopOpacity={0.15} />
                                <stop offset="95%" stopColor={COLORS[i % COLORS.length]} stopOpacity={0} />
                            </linearGradient>
                        ))}
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ border: '1px solid #e2e8f0', borderRadius: 0, fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
                    {keys.map((k, i) => (
                        <Area key={k} type="monotone" dataKey={k} stroke={COLORS[i % COLORS.length]}
                            strokeWidth={2} fill={`url(#grad-${i})`} dot={false} />
                    ))}
                </AreaChart>
            )
        }
        // Default: line
        return (
            <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ border: '1px solid #e2e8f0', borderRadius: 0, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
                {keys.map((k, i) => (
                    <Line
                        key={k}
                        type="monotone"
                        dataKey={k}
                        stroke={COLORS[i % COLORS.length]}
                        strokeWidth={i === 0 ? 2.5 : 1.5}
                        strokeDasharray={STROKE_DASH[i] || '0'}
                        dot={i === 1 ? { r: 3, fill: '#1a3a5c' } : false}
                        activeDot={{ r: 5 }}
                    />
                ))}
            </LineChart>
        )
    }

    return (
        <div className="chart-block my-12 border border-slate-200 bg-white" style={{ padding: '28px 28px 20px' }}>
            {/* Header */}
            <div style={{
                fontSize: 11, fontWeight: 600, letterSpacing: '0.12em',
                textTransform: 'uppercase', color: '#007bff', marginBottom: 12,
                fontFamily: 'var(--font-dm-sans), sans-serif'
            }}>
                Visualization {chartNumber}
            </div>
            <h3 style={{
                fontSize: 20, fontWeight: 700, color: '#051c2c',
                fontFamily: 'var(--font-playfair), Georgia, serif',
                lineHeight: 1.3, marginBottom: subHeadline ? 6 : 20,
                letterSpacing: '-0.01em', borderBottom: 'none', padding: 0,
                background: 'none'
            }}>
                {headline}
            </h3>
            {subHeadline && (
                <p style={{ fontSize: 14, color: '#64748b', marginBottom: 20, fontStyle: 'italic' }}>
                    {subHeadline}
                </p>
            )}

            {/* Chart */}
            <div style={{ width: '100%', height: 320 }}>
                <ResponsiveContainer width="100%" height="100%">
                    {renderChart()}
                </ResponsiveContainer>
            </div>

            {/* Caption */}
            {sourceText && (
                <div style={{
                    marginTop: 16, paddingTop: 14,
                    borderTop: '1px solid #e2e8f0',
                    fontSize: 13, fontStyle: 'italic', color: '#64748b',
                    lineHeight: 1.6, fontFamily: 'var(--font-dm-sans), sans-serif'
                }}
                    dangerouslySetInnerHTML={{ __html: sourceText }}
                />
            )}
        </div>
    )
}
