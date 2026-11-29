'use client'

import { useImperativeHandle, useRef, useState, type ComponentProps, type Ref } from 'react'
import { cmsImageTypes, ImageCropDialog } from './ImageCropDialog'

export function ImageCropQueue({ files, onComplete, onCancel }: {
  files: File[]; onComplete: (files: File[]) => void; onCancel: () => void
}) {
  const [results, setResults] = useState<File[]>([])
  const index = results.length
  const current = files[index]
  const title = files.length > 1 ? `Crop image ${index + 1} of ${files.length}` : 'Crop image'
  function choose(file: File) {
    const selected = [...results, file]
    if (selected.length === files.length) onComplete(selected)
    else setResults(selected)
  }
  return <ImageCropDialog key={index} file={current} filename={current.name} title={title}
    onCancel={onCancel} onFile={choose} onOriginal={() => choose(current)} />
}

type InputProps = Omit<ComponentProps<'input'>, 'type' | 'onChange' | 'ref'> & { inputRef?: Ref<HTMLInputElement>; onPick?: (files: File[]) => void }

export function CropImageInput({ accept = cmsImageTypes, inputRef, onPick, ...props }: InputProps) {
  const [queue, setQueue] = useState<File[]>([])
  const element = useRef<HTMLInputElement | null>(null)
  const selected = useRef<File[]>([])
  useImperativeHandle(inputRef, () => element.current!, [])
  function restore(files: File[]) {
    if (!element.current) return
    const transfer = new DataTransfer()
    for (const file of files) transfer.items.add(file)
    element.current.files = transfer.files
  }
  return <>
    <input {...props} type="file" accept={accept} ref={element} onChange={(event) => {
      const files = Array.from(event.currentTarget.files ?? [])
      restore(selected.current)
      if (files.length) setQueue(files)
    }} />
    {queue.length > 0 && <ImageCropQueue files={queue} onCancel={() => setQueue([])} onComplete={(files) => {
      setQueue([])
      if (onPick) onPick(files)
      else {
        selected.current = files
        restore(files)
      }
    }} />}
  </>
}
