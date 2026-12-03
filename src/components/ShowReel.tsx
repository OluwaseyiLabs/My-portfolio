import { useEffect, useRef, useState } from 'react'
import { safeMediaUrl } from '../lib/safeUrl'
import { reelBackgroundCss } from '../lib/showreel'
import { useAspects } from '../lib/useAspects'

interface ShowReelProps {
  urls: string[]
  alt: string
  /** backdrop id (see REEL_BACKGROUNDS) */
  background?: string
  className?: string
}

const PANS = ['reel-pan-down', 'reel-zoom', 'reel-pan-up'] as const
const FIRST_MS = 1000 // first image: just a quick look, so someone scrolling past sees it move
const HOLD_MS = 1900

const ENTER = ['reel-in-r', 'reel-in-b', 'reel-in-l'] as const
const EXIT = ['reel-out-l', 'reel-out-t', 'reel-out-r'] as const

/**
 * Looping preview built from a project's images: each image sits in a panel over a neutral
 * backdrop, drifts (pans or zooms) for a few seconds, then the next one slides in from the
 * right. Plays as soon as it mounts, whether or not it is on screen yet.
 */
export default function ShowReel({ urls, alt, background, className = '' }: ShowReelProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState({ cur: 0, prev: -1 })
  const reduced =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const count = urls.length
  const aspects = useAspects(urls)

  // Load every image up front so the first slide change never waits on the network
  useEffect(() => {
    urls.forEach((u) => {
      const im = new Image()
      im.src = safeMediaUrl(u)
    })
  }, [urls.join('|')])

  useEffect(() => {
    setState({ cur: 0, prev: -1 })
  }, [count])

  useEffect(() => {
    if (count < 2) return
    let timer = 0
    const next = (delay: number) => {
      timer = window.setTimeout(() => {
        setState((s) => ({ cur: (s.cur + 1) % count, prev: s.cur }))
        next(HOLD_MS)
      }, delay)
    }
    next(FIRST_MS)
    return () => window.clearTimeout(timer)
  }, [count])

  if (count === 0) return null

  // The card is 16:10. Every screen is shown whole inside it, with room around it for the
  // backdrop; only very tall full-page captures are cropped and slowly pan to reveal the rest.
  const FRAME = 1.6
  const panelBox = (r: number): React.CSSProperties =>
    r < 0.6 ? { width: '86%', height: '88%' } : r >= FRAME ? { width: '88%', aspectRatio: String(r) } : { height: '88%', aspectRatio: String(r) }

  const slide = (i: number, role: 'in' | 'out' | 'still') => {
    const r = aspects[urls[i]] ?? FRAME
    const tall = r < 0.6
    return (
      <div
        key={`${i}-${role}-${state.cur}`}
        className={`reel-slide flex items-center justify-center ${
          reduced ? '' : role === 'in' ? ENTER[i % 3] : role === 'out' ? EXIT[state.cur % 3] : ''
        }`}
      >
        <div
          className={`overflow-hidden rounded-[5px] bg-white shadow-[0_22px_44px_-14px_rgba(0,0,0,0.38),0_3px_8px_rgba(0,0,0,0.10)] ${
            !tall && !reduced && role !== 'out' ? 'reel-zoom' : ''
          }`}
          style={panelBox(r)}
        >
          <img
            src={safeMediaUrl(urls[i])}
            alt={i === state.cur ? alt : ''}
            decoding="async"
            draggable={false}
            className={`block w-full h-full select-none ${tall ? 'object-cover' : 'object-contain'} ${
              tall && !reduced && role !== 'out' ? PANS[i % 2 === 0 ? 0 : 2] : ''
            }`}
          />
        </div>
      </div>
    )
  }

  return (
    <div
      ref={ref}
      className={`relative overflow-hidden ${className}`}
      style={{ background: reelBackgroundCss(background ?? 'fog') }}
    >
      {!reduced && state.prev >= 0 && state.prev !== state.cur && slide(state.prev, 'out')}
      {slide(state.cur, state.prev >= 0 ? 'in' : 'still')}
    </div>
  )
}
