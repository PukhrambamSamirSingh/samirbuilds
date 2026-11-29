import { useEffect, useState } from 'react'

/**
 * Computes a supersampled devicePixelRatio capped safely for the viewport.
 */
export function getClampedDpr(minDpr = 2, maxDpr = 3.5, capOnWideScreen = false) {
  if (typeof window === 'undefined') return minDpr
  const effectiveMax = capOnWideScreen && window.innerWidth > 2200 ? Math.min(maxDpr, 2.5) : maxDpr
  const nativeDpr = window.devicePixelRatio || minDpr
  return Math.min(effectiveMax, Math.max(minDpr, nativeDpr))
}

/**
 * Tracks browser zoom and DPR changes so canvases and WebGL scenes stay sharp when zoomed.
 */
export function useCrispDpr(minDpr = 2, maxDpr = 3.5, capOnWideScreen = false) {
  const [dpr, setDpr] = useState(() => getClampedDpr(minDpr, maxDpr, capOnWideScreen))

  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    const syncDpr = () => {
      const next = getClampedDpr(minDpr, maxDpr, capOnWideScreen)
      setDpr((prev) => (Math.abs(prev - next) > 0.01 ? next : prev))
    }

    window.addEventListener('resize', syncDpr, { passive: true })

    let mq = null
    if (typeof window.matchMedia === 'function') {
      mq = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`)
      mq.addEventListener('change', syncDpr)
    }

    return () => {
      window.removeEventListener('resize', syncDpr)
      mq?.removeEventListener('change', syncDpr)
    }
  }, [minDpr, maxDpr, capOnWideScreen, dpr])

  return dpr
}

