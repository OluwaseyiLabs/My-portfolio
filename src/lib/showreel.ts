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

export function reelBackgroundCss(id?: string | null): string | undefined {
  return REEL_BACKGROUNDS.find((b) => b.id === id)?.css
}
