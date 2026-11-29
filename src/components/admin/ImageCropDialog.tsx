'use client'

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { Crop, RotateCcw, X } from 'lucide-react'
import { fitCrop, moveCrop, wholeImage, zoomCrop, type CropHandle, type CropRect, type ImageSize, type SavedCrop } from '@/lib/image-crop'

const ratios = [
  { value: 'free', label: 'Free', aspect: null },
  { value: '16:9', label: '16:9 landscape', aspect: 16 / 9 },
  { value: '5:4', label: '5:4 landscape', aspect: 5 / 4 },
  { value: '1:1', label: '1:1 square', aspect: 1 },
  { value: '4:5', label: '4:5 portrait', aspect: 4 / 5 },
  { value: '9:16', label: '9:16 portrait', aspect: 9 / 16 },
] as const

const handles: CropHandle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']
export const cmsImageTypes = 'image/jpeg,image/png,image/webp,image/avif,image/gif'

type Props = {
  src?: string
  file?: File
  initial?: SavedCrop | null
  suggestedRatio?: '16:9' | '5:4' | '4:5' | '9:16'
  title?: string
  onCancel: () => void
  onOriginal?: () => void
} & ({ onApply: (crop: SavedCrop) => void; filename?: never; onFile?: never } |
  { onApply?: never; filename: string; onFile: (file: File) => void })

export function ImageCropDialog({ src, file, initial, suggestedRatio, title = 'Crop image', onCancel, onOriginal, onApply, filename, onFile }: Props) {
  const headingId = useId()
  const hintId = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const surface = useRef<HTMLDivElement>(null)
  const pointer = useRef<{ id: number; handle: CropHandle; x: number; y: number; crop: CropRect; width: number; height: number } | null>(null)
  const [size, setSize] = useState<ImageSize | null>(null)
  const [crop, setCrop] = useState<CropRect>(initial ?? wholeImage)
  const [ratio, setRatio] = useState<(typeof ratios)[number]['value']>(initial ? 'free' : suggestedRatio ?? 'free')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const preset = ratios.find((option) => option.value === ratio)!
  const cropAspect = size && crop.width * size.width / (crop.height * size.height)
  const baseline = size && fitCrop(size, cropAspect || null)
  const zoom = baseline ? Math.max(1, baseline.width / crop.width) : 1
  const maxZoom = baseline ? Math.max(1, Math.min(baseline.width / .04, baseline.height / .04)) : 1

  useEffect(() => {
    const node = dialog.current
    node?.showModal()
    return () => node?.close()
  }, [])

  useEffect(() => {
    if (!file || !image.current) return
    const url = URL.createObjectURL(file)
    image.current.src = url
    return () => URL.revokeObjectURL(url)
  }, [file])

  function begin(event: PointerEvent<HTMLDivElement>) {
    if (!surface.current || event.button !== 0 || busy || pointer.current) return
    const bounds = surface.current.getBoundingClientRect()
    const handle = ((event.target as HTMLElement).dataset.cropHandle ?? 'move') as CropHandle
    event.currentTarget.setPointerCapture(event.pointerId)
    pointer.current = { id: event.pointerId, handle, x: event.clientX, y: event.clientY, crop, width: bounds.width, height: bounds.height }
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    const start = pointer.current
    if (!start || start.id !== event.pointerId) return
    setCrop(moveCrop(start.crop, start.handle, (event.clientX - start.x) / start.width, (event.clientY - start.y) / start.height, Boolean(preset.aspect)))
  }

  function nudge(event: KeyboardEvent<HTMLDivElement>) {
    const distance = event.shiftKey ? .05 : .01
    const dx = event.key === 'ArrowLeft' ? -distance : event.key === 'ArrowRight' ? distance : 0
    const dy = event.key === 'ArrowUp' ? -distance : event.key === 'ArrowDown' ? distance : 0
    if (!dx && !dy) return
    event.preventDefault()
    const handle = ((event.target as HTMLElement).dataset.cropHandle ?? 'move') as CropHandle
    setCrop((current) => moveCrop(current, handle, dx, dy, Boolean(preset.aspect)))
  }

  function reset() {
    if (size) setCrop(fitCrop(size, preset.aspect))
  }

  async function apply() {
    if (!size || !image.current || !cropAspect) return
    if (onApply) {
      const rounded = (value: number) => Math.round(value * 1e6) / 1e6
      onApply({
        x: rounded(Math.max(0, crop.x)), y: rounded(Math.max(0, crop.y)),
        width: rounded(crop.width), height: rounded(crop.height), aspect: cropAspect,
      })
      return
    }
    setError('')
    setBusy(true)
    try {
      const scale = Math.min(1, 2400 / Math.max(size.width * crop.width, size.height * crop.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(size.width * crop.width * scale))
      canvas.height = Math.max(1, Math.round(size.height * crop.height * scale))
      const context = canvas.getContext('2d')
      if (!context) throw Error('Crop export is unavailable.')
      context.drawImage(image.current, crop.x * size.width, crop.y * size.height, crop.width * size.width, crop.height * size.height, 0, 0, canvas.width, canvas.height)
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((result) => result ? resolve(result) : reject(Error('The cropped image could not be saved.')), 'image/webp', .92),
      )
      onFile(new File([blob], `${filename.replace(/\.[^.]+$/, '')}-crop.${blob.type === 'image/webp' ? 'webp' : 'png'}`, { type: blob.type }))
    } catch {
      setError('Could not export the crop. Use the original or upload a copy of the image.')
      setBusy(false)
    }
  }

  return createPortal(<dialog ref={dialog} className="cms-crop-dialog" aria-labelledby={headingId} aria-describedby={hintId} onCancel={(event) => { event.preventDefault(); if (!busy) onCancel() }}>
    <header className="cms-crop-header"><h2 id={headingId}>{title}</h2><button type="button" aria-label="Close crop editor" disabled={busy} onClick={onCancel}><X size={20} /></button></header>
    <div className="cms-crop-controls">
      <label>Aspect ratio<select value={ratio} disabled={!size || busy} onChange={(event) => {
        const option = ratios.find(({ value }) => value === event.target.value)
        if (!option || !size) return
        setRatio(option.value)
        if (option.aspect) setCrop(fitCrop(size, option.aspect, { x: crop.x + crop.width / 2, y: crop.y + crop.height / 2 }))
      }}>{ratios.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label className="cms-crop-zoom">Zoom <output>{Math.round(zoom * 100)}%</output><input aria-label="Zoom" type="range" min={1} max={maxZoom} step={.01} value={Math.min(zoom, maxZoom)}
        disabled={!baseline || busy || maxZoom <= 1} onChange={(event) => { if (baseline) setCrop(zoomCrop(crop, baseline, Number(event.target.value))) }} /></label>
    </div>
    <p id={hintId} className="cms-crop-hint">Drag the frame to move it or drag the handles to resize. Arrow keys also work.</p>
    <div className="cms-crop-workspace">
      <div className="cms-crop-surface" ref={surface}>
        {/* The editor needs the source image's dimensions and browser-decoded pixels. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} ref={image} alt="" draggable={false} onError={() => setError('The source image could not be opened.')}
          onLoad={(event) => {
            const next = { width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight }
            setSize(next)
            if (!initial) setCrop(fitCrop(next, preset.aspect))
          }} />
        {size && <div className="cms-crop-frame" role="group" tabIndex={0} aria-label="Crop frame" onKeyDown={nudge}
          style={{ left: `${crop.x * 100}%`, top: `${crop.y * 100}%`, width: `${crop.width * 100}%`, height: `${crop.height * 100}%` }}
          onPointerDown={begin} onPointerMove={drag} onPointerUp={() => { pointer.current = null }} onLostPointerCapture={() => { pointer.current = null }}>
          {handles.map((handle) => <button type="button" className="cms-crop-handle" key={handle} data-crop-handle={handle} aria-label={`Resize crop ${handle}`} disabled={busy} />)}
        </div>}
      </div>
    </div>
    {error && <p className="cms-crop-error" role="alert">{error}</p>}
    <footer className="cms-crop-actions">
      <button type="button" className="text-link" disabled={!size || busy} onClick={reset}><RotateCcw size={15} aria-hidden="true" /> Reset frame</button>
      <div>{onOriginal && <button type="button" className="button cms-secondary" disabled={busy} onClick={onOriginal}>Use original</button>}
        <button type="button" className="button button-dark" disabled={!size || busy} onClick={() => void apply()}><Crop size={16} aria-hidden="true" /> {busy ? 'Applying…' : 'Apply crop'}</button></div>
    </footer>
  </dialog>, document.body)
}
