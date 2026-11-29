export type CropRect = { x: number; y: number; width: number; height: number }
export type SavedCrop = CropRect & { aspect: number }
export type ImageSize = { width: number; height: number }
export type CropHandle = 'move' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw'

export const wholeImage: CropRect = { x: 0, y: 0, width: 1, height: 1 }
const minimum = .04
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max))

export function readSavedCrop(value: string): SavedCrop | null {
  try {
    const crop = JSON.parse(value) as Partial<SavedCrop> | null
    if (!crop) return null
    const { x, y, width, height, aspect } = crop
    if (typeof x !== 'number' || typeof y !== 'number' || typeof width !== 'number' || typeof height !== 'number' || typeof aspect !== 'number') return null
    if (![x, y, width, height, aspect].every(Number.isFinite) || x < 0 || y < 0 ||
      width < minimum - 1e-8 || height < minimum - 1e-8 || x + width > 1.000001 || y + height > 1.000001 || aspect < .01 || aspect > 100) return null
    return { x, y, width, height, aspect }
  } catch {
    return null
  }
}

export function fitCrop(image: ImageSize, aspect: number | null, center = { x: .5, y: .5 }): CropRect {
  if (!aspect) return wholeImage
  const normalized = aspect * image.height / image.width
  const width = Math.min(1, normalized)
  const height = Math.min(1, 1 / normalized)
  return { x: clamp(center.x - width / 2, 0, 1 - width), y: clamp(center.y - height / 2, 0, 1 - height), width, height }
}

export function zoomCrop(crop: CropRect, baseline: CropRect, zoom: number): CropRect {
  const width = baseline.width / zoom
  const height = baseline.height / zoom
  return { x: clamp(crop.x + (crop.width - width) / 2, 0, 1 - width), y: clamp(crop.y + (crop.height - height) / 2, 0, 1 - height), width, height }
}

export function moveCrop(crop: CropRect, handle: CropHandle, dx: number, dy: number, lockAspect: boolean): CropRect {
  const { x, y, width, height } = crop
  if (handle === 'move') return { ...crop, x: clamp(x + dx, 0, 1 - width), y: clamp(y + dy, 0, 1 - height) }
  const right = x + width
  const bottom = y + height
  const west = handle.includes('w'), east = handle.includes('e'), north = handle.includes('n'), south = handle.includes('s')
  if (!lockAspect) {
    const left = west ? clamp(x + dx, 0, right - minimum) : x
    const top = north ? clamp(y + dy, 0, bottom - minimum) : y
    return { x: left, y: top, width: (east ? clamp(right + dx, x + minimum, 1) : right) - left, height: (south ? clamp(bottom + dy, y + minimum, 1) : bottom) - top }
  }

  const scaleX = (west ? -dx : east ? dx : 0) / width
  const scaleY = (north ? -dy : south ? dy : 0) / height
  const scaleChange = Math.abs(scaleX) > Math.abs(scaleY) ? scaleX : scaleY
  const horizontalLimit = west ? right / width : east ? (1 - x) / width : 2 * Math.min(x + width / 2, 1 - x - width / 2) / width
  const verticalLimit = north ? bottom / height : south ? (1 - y) / height : 2 * Math.min(y + height / 2, 1 - y - height / 2) / height
  const lower = Math.min(1, Math.max(minimum / width, minimum / height))
  const scale = clamp(1 + scaleChange, lower, Math.min(horizontalLimit, verticalLimit))
  return {
    x: west ? right - width * scale : east ? x : x + width * (1 - scale) / 2,
    y: north ? bottom - height * scale : south ? y : y + height * (1 - scale) / 2,
    width: width * scale,
    height: height * scale,
  }
}
