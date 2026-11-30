import { useEffect, useId, useMemo, useRef, useState } from 'react'

function buildNestedGridPaths(width, height, cellSize) {
  const subStep = cellSize / 8
  const subCols = Math.ceil(width / subStep)
  const subRows = Math.ceil(height / subStep)
  const totalWidth = subCols * subStep
  const totalHeight = subRows * subStep

  const majorParts = []
  const minorParts = []

  for (let i = 0; i <= subCols; i++) {
    const coord = i * subStep + 0.5
    const segment = `M${coord} 0V${totalHeight}`
    if (i % 8 === 0) {
      majorParts.push(segment)
    } else {
      minorParts.push(segment)
    }
  }

  for (let j = 0; j <= subRows; j++) {
    const coord = j * subStep + 0.5
    const segment = `M0 ${coord}H${totalWidth}`
    if (j % 8 === 0) {
      majorParts.push(segment)
    } else {
      minorParts.push(segment)
    }
  }

  return {
    majorPath: majorParts.join(' '),
    minorPath: minorParts.join(' '),
  }
}

function getTextSoftenBackground(textSoften, isDark, isMobile) {
  if (!textSoften || textSoften === 'none') return undefined
  const bgRgb = isDark ? '0, 0, 0' : '248, 250, 252'

  if (textSoften === 'center') {
    return `radial-gradient(ellipse 84% 52% at 50% 49%, rgba(${bgRgb}, 0.64) 0%, rgba(${bgRgb}, 0.42) 52%, rgba(${bgRgb}, 0) 88%)`
  }

  if (textSoften === 'about') {
    if (isMobile) {
      return `radial-gradient(ellipse 86% 72% at 50% 48%, rgba(${bgRgb}, 0.62) 0%, rgba(${bgRgb}, 0.40) 48%, rgba(${bgRgb}, 0) 88%)`
    }
    return [
      `radial-gradient(ellipse 46% 26% at 50% 13%, rgba(${bgRgb}, 0.60) 0%, rgba(${bgRgb}, 0.32) 55%, rgba(${bgRgb}, 0) 100%)`,
      `radial-gradient(ellipse 58% 62% at 62% 58%, rgba(${bgRgb}, 0.62) 0%, rgba(${bgRgb}, 0.42) 52%, rgba(${bgRgb}, 0) 88%)`,
    ].join(', ')
  }

  return undefined
}

/**
 * Pure vector 8x8 nested SVG grid so zoom/pinch-zoom never triggers raster mask blurring.
 */
function NestedVectorGrid({
  isDark = true,
  cellSize = 48,
  mobileCellSize,
  minorOpacity,
  textSoften = 'none',
  className = 'absolute inset-0 overflow-hidden pointer-events-none',
  style,
}) {
  const gradId = useId()
  const containerRef = useRef(null)
  const needsCompactListener = Boolean(mobileCellSize || textSoften === 'about')
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  )

  const activeCellSize = isMobile && mobileCellSize ? mobileCellSize : cellSize

  const [size, setSize] = useState(() =>
    activeCellSize <= 48 ? { width: 480, height: 920 } : { width: 1440, height: 900 }
  )

  useEffect(() => {
    if (typeof window === 'undefined' || !needsCompactListener) return undefined
    const compactQuery = window.matchMedia('(max-width: 767px)')
    const onCompactChange = (e) => setIsMobile(e.matches)
    compactQuery.addEventListener('change', onCompactChange)
    return () => compactQuery.removeEventListener('change', onCompactChange)
  }, [needsCompactListener])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return undefined

    const updateSize = () => {
      const nextW = Math.ceil(el.clientWidth || 0)
      const nextH = Math.ceil(el.clientHeight || 0)
      if (!nextW || !nextH) return
      setSize((prev) =>
        Math.abs(prev.width - nextW) >= 2 || Math.abs(prev.height - nextH) >= 2
          ? { width: nextW, height: nextH }
          : prev
      )
    }

    if (typeof ResizeObserver === 'undefined') {
      const frame = requestAnimationFrame(updateSize)
      return () => cancelAnimationFrame(frame)
    }

    const observer = new ResizeObserver(updateSize)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const { majorPath, minorPath } = useMemo(
    () => buildNestedGridPaths(size.width, size.height, activeCellSize),
    [size.width, size.height, activeCellSize]
  )

  const resolvedMinorOpacity = minorOpacity ?? (isDark ? 0.36 : 0.30)
  const textSoftenBackground = getTextSoftenBackground(textSoften, isDark, isMobile)

  const stops = isDark
    ? [
        { offset: '0%', color: '#7db6f6', opacity: 0.18 },
        { offset: '32%', color: '#f6d466', opacity: 0.16 },
        { offset: '64%', color: '#f69a5c', opacity: 0.17 },
        { offset: '100%', color: '#68c2f2', opacity: 0.18 },
      ]
    : [
        { offset: '0%', color: '#2563eb', opacity: 0.12 },
        { offset: '32%', color: '#ca8a04', opacity: 0.11 },
        { offset: '64%', color: '#ea580c', opacity: 0.11 },
        { offset: '100%', color: '#0284c7', opacity: 0.12 },
      ]

  return (
    <div ref={containerRef} aria-hidden="true" className={className} style={style}>
      <svg
        width="100%"
        height="100%"
        className="block w-full h-full"
        shapeRendering="crispEdges"
      >
        <defs>
          <linearGradient
            id={gradId}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="85%"
            gradientUnits="userSpaceOnUse"
          >
            {stops.map((stop) => (
              <stop
                key={stop.offset}
                offset={stop.offset}
                stopColor={stop.color}
                stopOpacity={stop.opacity}
              />
            ))}
          </linearGradient>
        </defs>
        <path
          d={minorPath}
          stroke={`url(#${gradId})`}
          strokeOpacity={resolvedMinorOpacity}
          strokeWidth={1}
          fill="none"
        />
        <path
          d={majorPath}
          stroke={`url(#${gradId})`}
          strokeWidth={1}
          fill="none"
        />
      </svg>
      {textSoftenBackground && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ backgroundImage: textSoftenBackground }}
        />
      )}
    </div>
  )
}

export default NestedVectorGrid
