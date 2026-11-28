'use client'

import { useState } from 'react'

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const emptyDate = { month: '', year: '' }
type DateParts = typeof emptyDate

function parseDate(label: string): DateParts | null {
  const match = /^(?:([a-z]+)\.?\s+)?(\d{4})$/i.exec(label)
  if (!match) return null
  const month = months.findIndex((name) => name.toLowerCase() === match[1]?.slice(0, 3).toLowerCase()) + 1
  if (match[1] && !month) return null
  return { month: month ? String(month) : '', year: match[2] }
}

function parsePeriod(value: string) {
  const [first, last, ...rest] = value.trim().split(/\s*[-–—]\s*/)
  const start = first ? parseDate(first) : emptyDate
  const present = /^(present|current|now)$/i.test(last || '')
  const end = last && !present ? parseDate(last) : emptyDate
  return !rest.length && start && end ? { start, end, present } : null
}

function formatDate(date: DateParts) {
  return [months[Number(date.month) - 1], date.year].filter(Boolean).join(' ')
}

export default function CareerPeriodField({ initial, onChange, disabled }: { initial: string; onChange: (value: string) => void; disabled?: boolean }) {
  const parsed = parsePeriod(initial)
  const [dates, setDates] = useState(parsed ?? { start: emptyDate, end: emptyDate, present: false })
  const [legacy, setLegacy] = useState(!parsed)
  const [error, setError] = useState('')

  function update(next: typeof dates) {
    setDates(next)
    const start = Number(next.start.year) * 12 + Number(next.start.month || 1)
    const end = Number(next.end.year) * 12 + Number(next.end.month || 12)
    const invalidYear = [next.start, ...(next.present ? [] : [next.end])].some(({ year }) => year && !/^[1-9]\d{3}$/.test(year))
    const missingEndYear = !next.present && next.end.month && !next.end.year
    const reversed = !next.present && next.start.year && next.end.year && end < start
    setError(invalidYear ? 'Enter a four-digit year.' : missingEndYear ? 'Enter the end year.' : reversed ? 'The end date must be on or after the start date.' : '')
    if (!next.start.year || invalidYear || missingEndYear || reversed) { onChange(''); return }
    const endLabel = next.present ? 'Present' : formatDate(next.end)
    onChange([formatDate(next.start), endLabel].filter(Boolean).join(' – '))
  }

  return <fieldset className="career-period-fields" disabled={disabled}>
    <legend>Period</legend>
    {legacy ? <div>
      <p>{initial}</p>
      <button type="button" className="text-link" onClick={() => { setLegacy(false); onChange('') }}>Enter dates</button>
    </div> : <>
      <div className="career-period-inputs">
        {(['start', 'end'] as const).map((part) => <div className="career-date-fields" key={part}>
          <label>{part === 'start' ? 'Start month' : 'End month'}<select value={dates[part].month} disabled={part === 'end' && dates.present}
            onChange={(event) => update({ ...dates, [part]: { ...dates[part], month: event.target.value } })}>
            <option value="">Month</option>
            {months.map((month, index) => <option key={month} value={index + 1}>{month}</option>)}
          </select></label>
          <label>{part === 'start' ? 'Start year' : 'End year'}<input type="text" inputMode="numeric" maxLength={4} placeholder="YYYY"
            value={dates[part].year} disabled={part === 'end' && dates.present}
            onChange={(event) => update({ ...dates, [part]: { ...dates[part], year: event.target.value } })} /></label>
        </div>)}
      </div>
      <label className="career-present"><input type="checkbox" checked={dates.present} onChange={(event) => update({ ...dates, present: event.target.checked })} /> Present (ongoing)</label>
      {error && <p role="alert">{error}</p>}
    </>}
  </fieldset>
}
