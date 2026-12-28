import { StatDelta } from '@/components/ui/stat-card'
import { cn } from '@/lib/cn'
import { formatPercent } from '@/lib/format'

export interface DeltaProps {
  /** Change as a fraction: 0.043 → "↑ 4.3%", -0.02 → "↓ 2%". */
  value: number
  /** Pass `down` when a falling value is good news (churn, bounce rate): the colours swap, the arrow does not. */
  improvesWhen?: 'up' | 'down'
  className?: string
}

/** Period-over-period change with an arrow; green when it is an improvement, red when it is not. */
export function Delta({ value, improvesWhen = 'up', className }: DeltaProps) {
  const direction = value < 0 ? 'down' : 'up'
  const tone = improvesWhen === 'up' ? null : direction === 'down' ? 'text-success' : 'text-danger'
  return (
    <StatDelta direction={direction} className={cn(tone, className)}>
      {formatPercent(Math.abs(value))}
    </StatDelta>
  )
}
