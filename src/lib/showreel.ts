import type { PortfolioProject } from '../types/portfolio'

const AUTO_MAX = 6

/**
 * Images for a project's card animation. A saved selection of 2 or more wins. Otherwise (never remixed,
 * or an empty selection) every picture of the project is used: gallery first, then case-study images.
 * Returns [] only when the owner switched the animation off.
 */
export function reelUrlsFor(p: Pick<PortfolioProject, 'showreel' | 'images' | 'section_image_urls'>): string[] {
  if (p.showreel && !p.showreel.enabled) return []
  const saved = (p.showreel?.urls ?? []).filter(Boolean)
  if (saved.length >= 2) return saved
  const all = [...(p.images ?? []).map((i) => i.public_url), ...(p.section_image_urls ?? [])].filter(Boolean)
  return [...new Set(all)].slice(0, AUTO_MAX)
}

/** The owner's background library (kept in portfolio_site_content under REEL_LIBRARY_KEY). */
export interface ReelLibrary {
  /** preset ids the owner removed from the picker */
  hidden: string[]
  /** pictures the owner uploaded (already cropped to the card ratio) */
  custom: { id: string; url: string; path: string }[]
}
export const REEL_LIBRARY_KEY = 'studio.reel_backgrounds'
export const EMPTY_REEL_LIBRARY: ReelLibrary = { hidden: [], custom: [] }

export interface ReelBackground {
  id: string
  name: string
  css: string
}

const dots = (bg: string, dot: string) => `radial-gradient(${dot} 1.2px, transparent 1.2px) 0 0 / 14px 14px, ${bg}`
const grid = (bg: string, line: string) =>
  `linear-gradient(${line} 1px, transparent 1px) 0 0 / 22px 22px, linear-gradient(90deg, ${line} 1px, transparent 1px) 0 0 / 22px 22px, ${bg}`

/** Backdrops the owner can pick for the card preview (shown behind the sliding images). */
export const REEL_BACKGROUNDS: ReelBackground[] = [
  { id: 'paper', name: 'Paper', css: '#f1f1ef' },
  { id: 'concrete', name: 'Concrete', css: '#d9d9d6' },
  { id: 'graphite', name: 'Graphite', css: '#2b2b2b' },
  { id: 'ink', name: 'Ink', css: '#0d0d0d' },
  { id: 'fog', name: 'Fog', css: 'linear-gradient(135deg, #f6f6f6, #c9c9c9)' },
  { id: 'steel', name: 'Steel', css: 'linear-gradient(160deg, #505050, #181818)' },
  { id: 'dots', name: 'Dots', css: dots('#efefef', '#00000030') },
  { id: 'grid', name: 'Grid', css: grid('#f5f5f5', '#00000012') },
  { id: 'stripes', name: 'Stripes', css: 'repeating-linear-gradient(45deg, #ececec 0 10px, #e0e0e0 10px 20px)' },
  { id: 'forest', name: 'Forest', css: 'linear-gradient(135deg, #0f3d2e, #2a7a55)' },
  { id: 'ocean', name: 'Ocean', css: 'linear-gradient(135deg, #0b2a4a, #3a79a8)' },
  { id: 'sand', name: 'Sand', css: 'linear-gradient(135deg, #eadfcc, #c9b393)' },
  { id: 'dusk', name: 'Dusk', css: 'linear-gradient(135deg, #3a2a4d, #c9876b)' },
  { id: 'sage', name: 'Sage', css: 'linear-gradient(135deg, #d3dccb, #9db199)' },
  { id: 'clay', name: 'Clay', css: 'linear-gradient(135deg, #ecd3ca, #c4917f)' },
]

/** True when the backdrop is an uploaded picture (a web address or a just-picked file) rather than a preset id. */
export const isCustomBackground = (v?: string | null): boolean => !!v && /^(https?:\/\/|blob:)/i.test(v)

/** CSS for a backdrop: a preset id, or an uploaded picture stretched to cover the card. */
export function reelBackgroundCss(value?: string | null): string | undefined {
  // a plain colour sits under the picture so the card never goes black if the file is gone
  if (value && isCustomBackground(value)) return `url("${value.replace(/"/g, '%22')}") center / cover no-repeat, #e6e6e6`
  return REEL_BACKGROUNDS.find((b) => b.id === value)?.css
}
