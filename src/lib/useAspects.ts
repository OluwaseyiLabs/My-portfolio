import { useEffect, useState } from 'react'
import { safeMediaUrl } from './safeUrl'

/** Natural width/height of each image url. */
export function useAspects(urls: string[]): Record<string, number> {
  const [aspects, setAspects] = useState<Record<string, number>>({})
  const key = urls.join('|')
  useEffect(() => {
    let alive = true
    urls.forEach((u) => {
      const im = new Image()
      im.onload = () => alive && im.naturalHeight > 0 && setAspects((a) => ({ ...a, [u]: im.naturalWidth / im.naturalHeight }))
      im.src = safeMediaUrl(u)
    })
    return () => {
      alive = false
    }
  }, [key])
  return aspects
}
