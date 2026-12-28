import { cn } from '@/lib/cn'

const WIDTH = 80
const HEIGHT = 28
const PADDING = 2

const toneStyles = {
  up: 'text-success',
  down: 'text-danger',
  neutral: 'text-chart-1',
} as const

export interface SparklineProps {
  /** At least two values, oldest first. */
  values: ReadonlyArray<number>
  /** `up` is green, `down` red, `neutral` the primary chart colour. Say the change in text next to it. */
  tone?: keyof typeof toneStyles
  className?: string
}

/** Tiny decorative trend line for a list row (80×28). Hidden from assistive technology. */
export function Sparkline({ values, tone = 'neutral', className }: SparklineProps) {
  if (values.length < 2) return null
  const min = Math.min(...values)
  const range = Math.max(...values) - min || 1
  const step = (WIDTH - PADDING * 2) / (values.length - 1)
  const points = values
    .map((value, index) => {
      const x = PADDING + index * step
      const y = HEIGHT - PADDING - ((value - min) / range) * (HEIGHT - PADDING * 2)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      width={WIDTH}
      height={HEIGHT}
      fill="none"
      className={cn('shrink-0', toneStyles[tone], className)}
    >
      <polyline
        points={points}
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
