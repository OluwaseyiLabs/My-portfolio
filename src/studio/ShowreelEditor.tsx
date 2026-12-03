import { useState } from 'react'
import ShowReel from '../components/ShowReel'
import { REEL_BACKGROUNDS } from '../lib/showreel'

export interface ReelPoolItem {
  id: string
  url: string
  /** false for gallery images that were just added and are not saved yet */
  ready: boolean
}

interface Props {
  pool: ReelPoolItem[]
  enabled: boolean
  /** null = automatic (all gallery images) */
  selectedIds: string[] | null
  onChange: (enabled: boolean, selectedIds: string[] | null) => void
  alt: string
  background: string
  onBackgroundChange: (id: string) => void
}

const COUNTS = [2, 3, 4, 5, 6, 8]

export default function ShowreelEditor({ pool, enabled, selectedIds, onChange, alt, background, onBackgroundChange }: Props) {
  const usable = pool.filter((p) => p.ready)
  const [count, setCount] = useState(4)
  const picked = selectedIds ?? []
  const previewUrls = (selectedIds ?? pool.map((p) => p.id))
    .map((id) => pool.find((p) => p.id === id)?.url)
    .filter((u): u is string => !!u)

  const remix = () => {
    const shuffled = [...usable].sort(() => Math.random() - 0.5)
    onChange(true, shuffled.slice(0, Math.min(count, shuffled.length)).map((p) => p.id))
  }

  const toggle = (id: string) => {
    const base = selectedIds ?? usable.map((p) => p.id)
    onChange(true, base.includes(id) ? base.filter((x) => x !== id) : [...base, id])
  }

  return (
    <div className="pt-2 border-t border-line">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-fg">Card Preview Animation</p>
          <p className="text-[11px] text-muted mt-0.5 leading-relaxed">
            The project card on the homepage plays a short looping slideshow built from your images (gallery and
            case study images). Press Remix to pick a fresh set, or tap images to choose them yourself.
          </p>
        </div>
        <label className="flex items-center gap-2 text-xs font-bold text-fg cursor-pointer select-none whitespace-nowrap">
          <input type="checkbox" className="w-4 h-4 accent-fg" checked={enabled}
            onChange={(e) => onChange(e.target.checked, selectedIds)} />
          Enabled
        </label>
      </div>

      {enabled && (
        <div className="mt-3 grid sm:grid-cols-[minmax(0,260px)_1fr] gap-4 items-start">
          <div className="border border-line">
            {previewUrls.length >= 2 ? (
              <ShowReel urls={previewUrls} alt={alt} background={background} className="w-full aspect-[16/10]" />
            ) : (
              <div className="w-full aspect-[16/10] bg-surface flex items-center justify-center text-[11px] text-muted text-center px-4">
                Pick at least 2 saved images to see the animation.
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <label className="text-[11px] font-bold uppercase tracking-wider text-fg" htmlFor="reel-count">Images</label>
              <select id="reel-count" value={count} onChange={(e) => setCount(Number(e.target.value))}
                className="border border-line-strong px-2 py-1 text-xs bg-bg outline-none focus:border-fg">
                {COUNTS.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
              <button type="button" onClick={remix} disabled={usable.length < 2}
                className="px-3 py-1.5 border border-fg bg-fg text-bg text-[11px] font-bold uppercase tracking-wider hover:bg-bg hover:text-fg transition-colors disabled:opacity-40">
                ↻ Remix
              </button>
              {selectedIds && (
                <button type="button" onClick={() => onChange(true, null)}
                  className="text-[11px] font-bold underline text-muted hover:text-fg">
                  Use all gallery images
                </button>
              )}
            </div>

            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-fg mb-1.5">Background</p>
              <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Preview background">
                {REEL_BACKGROUNDS.map((b) => (
                  <button key={b.id} type="button" role="radio" aria-checked={background === b.id} title={b.name}
                    onClick={() => onBackgroundChange(b.id)}
                    style={{ background: b.css }}
                    className={`w-8 h-8 border ${background === b.id ? 'border-fg ring-2 ring-fg' : 'border-line-strong'}`} />
                ))}
              </div>
            </div>

            {pool.length === 0 ? (
              <p className="text-[11px] text-muted">Add gallery or case study images first.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {pool.map((p) => {
                  const order = picked.indexOf(p.id)
                  const on = selectedIds ? order >= 0 : p.ready && !p.url.startsWith('blob:')
                  return (
                    <button key={p.id} type="button" disabled={!p.ready} onClick={() => toggle(p.id)}
                      title={p.ready ? 'Include / exclude' : 'Save the project once to use this image'}
                      className={`relative w-16 h-11 border overflow-hidden ${on ? 'border-fg ring-2 ring-fg' : 'border-line opacity-60'} disabled:opacity-30`}>
                      <img src={p.url} alt="" className="w-full h-full object-cover" />
                      {selectedIds && order >= 0 && (
                        <span className="absolute top-0 left-0 bg-fg text-bg text-[10px] font-bold px-1">{order + 1}</span>
                      )}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
