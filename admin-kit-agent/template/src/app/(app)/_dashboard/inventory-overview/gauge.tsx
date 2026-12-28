import { cn } from '@/lib/cn'

const SEGMENTS = 30
const GAP_DEGREES = 2
const CENTER_X = 100
const CENTER_Y = 100
const RADIUS = 82
const SWEEP = (180 - GAP_DEGREES * (SEGMENTS - 1)) / SEGMENTS

function pointAt(degrees: number): string {
  const radians = (degrees * Math.PI) / 180
  const x = CENTER_X - RADIUS * Math.cos(radians)
  const y = CENTER_Y - RADIUS * Math.sin(radians)
  return `${x.toFixed(2)} ${y.toFixed(2)}`
}

/** Arc paths from left (0°) to right (180°), computed once. */
const segmentPaths: readonly string[] = Array.from({ length: SEGMENTS }, (_, index) => {
  const start = index * (SWEEP + GAP_DEGREES)
  return `M ${pointAt(start)} A ${RADIUS} ${RADIUS} 0 0 1 ${pointAt(start + SWEEP)}`
})

export const gaugeFrameStyles = 'relative mx-auto aspect-[200/104] w-full max-w-80'

export interface HalfGaugeProps {
  /** Filled share, 0 to 1. */
  value: number
  className?: string
}

/** Segmented half-circle gauge. Decorative: print the value as text next to it. */
export function HalfGauge({ value, className }: HalfGaugeProps) {
  const filled = Math.round(Math.min(1, Math.max(0, value)) * SEGMENTS)
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 104"
      fill="none"
      className={cn('size-full', className)}
    >
      {segmentPaths.map((path, index) => (
        <path
          key={path}
          d={path}
          strokeWidth={24}
          className={index < filled ? 'stroke-chart-1' : 'stroke-chart-track'}
        />
      ))}
    </svg>
  )
}
