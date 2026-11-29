const ratios = ['3 / 4', '9 / 16', '1 / 1', '9 / 16', '4 / 3', '3 / 4', '4 / 3', '1 / 1']

export default function LifeSkeleton() {
  return <div className="life-skeleton" role="status" aria-label="Loading Life posts">
    <div className="life-skeleton-grid" aria-hidden="true">{ratios.map((ratio, index) =>
      <div key={index}><div className="life-skeleton-media" style={{ aspectRatio: ratio }} /><div className="life-skeleton-copy" /></div>,
    )}</div>
  </div>
}
