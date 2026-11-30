import { useId } from 'react'

/**
 * Hexagonal isometric S-ribbon emblem with aurora cyan/blue/aqua/violet mesh coloring
 * and "Samir Builds" aligned horizontally on the right.
 */
function BrandLogo({ isDark = true, size = 'md' }) {
  const uid = useId().replace(/:/g, '')
  const clipId = `${uid}-clip`
  const baseGradId = `${uid}-base`
  const cyanGradId = `${uid}-cyan`
  const aquaGradId = `${uid}-aqua`
  const violetGradId = `${uid}-violet`

  const iconSizeClass =
    size === 'sm'
      ? 'h-9 sm:h-10 w-auto'
      : 'h-11 sm:h-12 md:h-[52px] w-auto'
  const textSizeClass =
    size === 'sm'
      ? 'text-[15px] sm:text-base'
      : 'text-[17px] sm:text-[18.5px] md:text-[20px]'
  const gapClass = size === 'sm' ? 'gap-1.5' : 'gap-1.5 sm:gap-2'

  return (
    <span className={`inline-flex items-center ${gapClass} select-none`}>
      <svg
        viewBox="9 3 82 94"
        className={`${iconSizeClass} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            {/* Outer top-left hexagon frame curving inward into lower-left rib */}
            <path d="M89 38.5L89 27.48L50 4.97L11 27.48L11 51.98L49 73.92L58.52 68.42L20.5 46.47L20.5 32.97L50 15.94L79.5 32.97Z" />
            {/* Center interlocking S-ribbon */}
            <path d="M73.4 36.49L50 22.97L26.6 36.49L26.6 40.99L63.9 62.53L63.9 69.5L73.4 64L73.4 57.01L41.77 38.75L50 34L63.9 42.03Z" />
            {/* Outer bottom-right hexagon frame */}
            <path d="M89 46L89 72.52L50 95.03L11 72.52L11 59.48L20.5 64.96L20.5 67.03L50 84.06L79.5 67.03L79.5 40.5Z" />
          </clipPath>

          {/* Diagonal base flow: ocean cyan -> royal electric blue -> deep violet */}
          <linearGradient id={baseGradId} x1="8" y1="8" x2="92" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isDark ? '#0891b2' : '#0284c7'} />
            <stop offset="45%" stopColor={isDark ? '#1d4ed8' : '#2563eb'} />
            <stop offset="78%" stopColor={isDark ? '#3b82f6' : '#4f46e5'} />
            <stop offset="100%" stopColor={isDark ? '#6d28d9' : '#7c3aed'} />
          </linearGradient>

          {/* Upper-left cyan teal sweep */}
          <radialGradient id={cyanGradId} cx="28%" cy="22%" r="48%">
            <stop offset="0%" stopColor={isDark ? '#22d3ee' : '#06b6d4'} stopOpacity="0.92" />
            <stop offset="55%" stopColor={isDark ? '#0ea5e9' : '#0284c7'} stopOpacity="0.45" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
          </radialGradient>

          {/* Lower-center luminous turquoise-aqua bloom */}
          <radialGradient id={aquaGradId} cx="46%" cy="72%" r="42%">
            <stop offset="0%" stopColor={isDark ? '#2dd4bf' : '#14b8a6'} stopOpacity="0.95" />
            <stop offset="52%" stopColor={isDark ? '#06b6d4' : '#0891b2'} stopOpacity="0.48" />
            <stop offset="100%" stopColor="#0891b2" stopOpacity="0" />
          </radialGradient>

          {/* Bottom-right electric violet sweep */}
          <radialGradient id={violetGradId} cx="84%" cy="68%" r="44%">
            <stop offset="0%" stopColor={isDark ? '#8b5cf6' : '#7c3aed'} stopOpacity="0.95" />
            <stop offset="55%" stopColor={isDark ? '#6d28d9' : '#5b21b6'} stopOpacity="0.52" />
            <stop offset="100%" stopColor="#5b21b6" stopOpacity="0" />
          </radialGradient>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          <rect x="0" y="0" width="100" height="100" fill={`url(#${baseGradId})`} />
          <rect x="0" y="0" width="100" height="100" fill={`url(#${cyanGradId})`} />
          <rect x="0" y="0" width="100" height="100" fill={`url(#${aquaGradId})`} />
          <rect x="0" y="0" width="100" height="100" fill={`url(#${violetGradId})`} />
        </g>
      </svg>

      <span
        className={`${textSizeClass} font-medium tracking-[-0.02em] leading-none transition-colors duration-200 ${
          isDark ? 'text-white' : 'text-black'
        }`}
        style={{ fontFeatureSettings: '"ss01" on, "cv11" 0' }}
      >
        Samir Builds
      </span>
    </span>
  )
}

export default BrandLogo
