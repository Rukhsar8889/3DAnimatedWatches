import { useEffect, useRef, useState } from 'react'

export default function MagicMirror({ productName, productImage, onClose }) {
  const [photo, setPhoto] = useState('')
  const [scale, setScale] = useState(72)
  const [rotation, setRotation] = useState(0)
  const [position, setPosition] = useState({ x: 50, y: 56 })
  const [error, setError] = useState('')
  const drag = useRef(null)

  useEffect(() => () => {
    if (photo) URL.revokeObjectURL(photo)
  }, [photo])

  const choosePhoto = (event) => {
    const file = event.target.files?.[0]
    setError('')
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Choose a JPG, PNG, or WebP image.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('The photo must be 10 MB or smaller.')
      return
    }
    setPhoto((current) => {
      if (current) URL.revokeObjectURL(current)
      return URL.createObjectURL(file)
    })
  }

  const beginDrag = (event) => {
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    const rect = event.currentTarget.parentElement.getBoundingClientRect()
    drag.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, x: position.x, y: position.y, width: rect.width, height: rect.height }
  }

  const moveDrag = (event) => {
    const start = drag.current
    if (!start || start.pointerId !== event.pointerId) return
    setPosition({
      x: Math.max(5, Math.min(95, start.x + ((event.clientX - start.startX) / start.width) * 100)),
      y: Math.max(5, Math.min(95, start.y + ((event.clientY - start.startY) / start.height) * 100)),
    })
  }

  return (
    <div className="fixed inset-0 z-[120] grid place-items-center bg-black/85 p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="mirror-title">
      <div className="w-full max-w-5xl rounded-2xl border border-diamond-100/10 bg-noir-900 p-4 text-diamond-100 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-gold-200/70">Private, on-device preview</p>
            <h2 id="mirror-title" className="mt-2 font-playfair text-2xl">Magic Mirror · {productName}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close Magic Mirror" className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-diamond-100/10">×</button>
        </div>
        <p className="mt-2 text-xs text-diamond-200/65">Choose a photo with your wrist visible. Your image stays in this browser; the watch overlay can be moved, rotated, and resized.</p>

        {!photo ? (
          <label className="mt-6 flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-gold-300/35 bg-noir-800/50 p-8 text-center">
            <span className="font-playfair text-xl">Choose your wrist photo</span>
            <span className="mt-2 text-xs text-diamond-200/60">JPG, PNG, or WebP · up to 10 MB</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} className="sr-only" />
          </label>
        ) : (
          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_250px]">
            <div className="relative mx-auto h-[55vh] min-h-72 w-full max-w-xl overflow-hidden rounded-xl bg-noir-800">
              <img src={photo} alt="Your uploaded wrist photo" className="h-full w-full select-none object-contain" />
              <div
                className="absolute touch-none cursor-grab active:cursor-grabbing"
                style={{ left: position.x + '%', top: position.y + '%', transform: 'translate(-50%, -50%)' }}
                onPointerDown={beginDrag}
                onPointerMove={moveDrag}
                onPointerUp={() => { drag.current = null }}
                onPointerCancel={() => { drag.current = null }}
                role="img"
                aria-label={productName + ' overlay; drag to position'}
              >
                <img
                  src={productImage}
                  alt=""
                  draggable="false"
                  className="pointer-events-none max-h-52 w-40 select-none object-contain drop-shadow-2xl sm:w-52"
                  style={{ opacity: 0.92, mixBlendMode: 'screen', transform: 'rotate(' + rotation + 'deg) scale(' + (scale / 100) + ')' }}
                />
              </div>
              <span className="pointer-events-none absolute bottom-2 left-2 rounded bg-black/60 px-2 py-1 text-[10px]">Drag the watch to your wrist</span>
            </div>
            <div className="space-y-5 rounded-xl border border-diamond-100/10 bg-noir-800/40 p-4">
              <label className="block text-xs uppercase tracking-widest text-diamond-200/65">Watch size
                <input type="range" min="45" max="130" value={scale} onChange={(e) => setScale(Number(e.target.value))} className="mt-3 w-full accent-amber-300" />
              </label>
              <label className="block text-xs uppercase tracking-widest text-diamond-200/65">Angle
                <input type="range" min="-45" max="45" value={rotation} onChange={(e) => setRotation(Number(e.target.value))} className="mt-3 w-full accent-amber-300" />
              </label>
              <label className="block text-xs uppercase tracking-widest text-diamond-200/65">Use another photo
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={choosePhoto} className="mt-2 block w-full text-xs normal-case tracking-normal" />
              </label>
              {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}
              <p className="text-[11px] leading-relaxed text-diamond-200/55">This is a placement preview, not an AI-generated fit simulation. It does not measure wrist size or guarantee product fit.</p>
            </div>
          </div>
        )}
        {error && !photo && <p role="alert" className="mt-3 text-xs text-rose-300">{error}</p>}
      </div>
    </div>
  )
}
