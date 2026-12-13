import { useId } from 'react'

import { brand } from '@/lib/theme'

// The Promethium mark: a drop of oil with a flame inside. The artwork is
// the same path as public/favicon.svg; keep the two in sync.
const MARK_PATH =
  'M32 4C40 13 54 25 54 38a22 22 0 0 1-44 0c0-13 14-25 22-34ZM32 22.5c5 6.8 11.8 11.3 11.8 19.7 0 6.8-5.6 11.3-11.8 11.3S20.2 49 20.2 42.2c0-5.6 4.5-9 5.6-13.4 1.1 2.2 2.8 4.4 4.5 4.4 0-3.9.6-7.3 1.7-10.7Z'

interface LogoProps {
  /** Rendered width and height in px. */
  readonly size?: number
  /** Accessible name. */
  readonly title?: string
}

export default function Logo({ size = 32, title = 'Promethium' }: LogoProps) {
  // Gradient ids are document-global, so make one per instance.
  const gradientId = `pm-logo-${useId().replace(/[^a-zA-Z0-9]/g, '')}`

  return (
    <svg width={size} height={size} viewBox='0 0 64 64' role='img' aria-label={title}>
      <defs>
        <linearGradient id={gradientId} x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0' stopColor={brand.amber} />
          <stop offset='1' stopColor={brand.ember} />
        </linearGradient>
      </defs>
      <path fill={`url(#${gradientId})`} fillRule='evenodd' d={MARK_PATH} />
    </svg>
  )
}
