'use client'

import { useId, type ComponentProps, type ReactElement, type ReactNode } from 'react'
import { ResponsiveContainer } from 'recharts'

import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'

/** Series colours. At most two series per chart: `primary` and `secondary`. */
export const chartColors = {
  primary: 'var(--color-chart-1)',
  secondary: 'var(--color-chart-2)',
  tertiary: 'var(--color-chart-3)',
  idle: 'var(--color-chart-idle)',
  track: 'var(--color-chart-track)',
  grid: 'var(--color-chart-grid)',
  cursor: 'var(--color-chart-cursor)',
} as const

/** Spread on `<XAxis>` and `<YAxis>`: no axis line, no tick marks. */
export const chartAxisProps = {
  axisLine: false,
  tickLine: false,
  tickMargin: 8,
} as const

/** Spread on `<CartesianGrid>`: horizontal dashed lines only. */
export const chartGridProps = {
  strokeDasharray: '3 3',
  vertical: false,
} as const

/** Pass as the chart's `margin`. */
export const chartMargin = {
  top: 8,
  right: 8,
  bottom: 0,
  left: 0,
} as const

export interface ChartContainerProps extends Omit<
  ComponentProps<'div'>,
  'children' | 'aria-label'
> {
  /** Required text alternative: what the chart shows and the takeaway, e.g. "Revenue by month, rising to $48K in June". */
  label: string
  /** Fixed height in pixels, so the layout does not shift while the chart measures itself. */
  height?: number
  /** One Recharts chart element (`<AreaChart>`, `<BarChart>`…). */
  children: ReactElement
}

/**
 * Fixed-height, responsive wrapper for one Recharts chart. Styles ticks and grid from tokens
 * and exposes the chart as an image with a text alternative; put a ChartLegend next to it.
 */
export function ChartContainer({
  label,
  height = 300,
  className,
  style,
  children,
  ...props
}: ChartContainerProps) {
  return (
    <div
      role="img"
      aria-label={label}
      data-slot="chart"
      {...props}
      style={{ height, ...style }}
      className={cn(
        'w-full min-w-0 text-xs leading-4',
        '[&_.recharts-cartesian-axis-tick_text]:fill-fg-subtle [&_.recharts-cartesian-axis-tick_text]:text-xs',
        '[&_.recharts-cartesian-grid_line]:stroke-chart-grid',
        '[&_.recharts-surface]:outline-none [&_.recharts-wrapper]:outline-none',
        className,
      )}
    >
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        {children}
      </ResponsiveContainer>
    </div>
  )
}

type ChartValue = number | string | ReadonlyArray<number | string>

/** The subset of a Recharts tooltip payload entry that the card reads. */
export interface ChartTooltipItem {
  name?: number | string
  value?: ChartValue
  color?: string
}

export interface ChartTooltipCardProps {
  /** Supplied by Recharts. */
  active?: boolean
  /** Supplied by Recharts: the hovered category. */
  label?: number | string
  /** Supplied by Recharts: one entry per series. */
  payload?: ReadonlyArray<ChartTooltipItem>
  /** Formats the title, e.g. a date. */
  formatLabel?: (label: number | string) => ReactNode
  /** Formats each value, e.g. `formatCurrency`. Defaults to `formatNumber`. */
  formatValue?: (value: number, name: string) => string
  className?: string
}

function renderValue(
  value: ChartValue | undefined,
  name: string,
  formatValue: ChartTooltipCardProps['formatValue'],
): string {
  if (value === undefined) return '—'
  if (typeof value === 'number') return formatValue ? formatValue(value, name) : formatNumber(value)
  if (typeof value === 'string') return value
  return value.map((part) => renderValue(part, name, formatValue)).join(' – ')
}

/**
 * Tooltip box for charts. Use as `<Tooltip content={<ChartTooltipCard formatValue={…} />} />`;
 * Recharts fills in `active`, `label` and `payload`.
 */
export function ChartTooltipCard({
  active,
  label,
  payload,
  formatLabel,
  formatValue,
  className,
}: ChartTooltipCardProps) {
  if (!active || !payload || payload.length === 0) return null

  return (
    <div
      data-slot="chart-tooltip"
      className={cn(
        'min-w-36 rounded-xl border border-line bg-card p-3 text-fg shadow-md',
        className,
      )}
    >
      {label === undefined || label === '' ? null : (
        <p className="mb-2 text-xs leading-4 font-medium text-fg-subtle">
          {formatLabel ? formatLabel(label) : label}
        </p>
      )}
      <ul className="space-y-1.5">
        {payload.map((item, index) => {
          const name = item.name === undefined ? '' : String(item.name)
          return (
            <li key={`${name}-${index}`} className="flex items-center gap-2 text-sm leading-5">
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: item.color ?? chartColors.idle }}
              />
              <span className="min-w-0 truncate text-fg-muted">{name}</span>
              <span className="ms-auto ps-4 font-semibold text-fg tabular-nums">
                {renderValue(item.value, name, formatValue)}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export interface ChartLegendItem {
  label: string
  /** A value from `chartColors`. */
  color: string
}

export interface ChartLegendProps extends Omit<ComponentProps<'ul'>, 'children'> {
  items: ReadonlyArray<ChartLegendItem>
}

/** HTML legend: one square swatch and name per series. Place it in the card header or under the chart. */
export function ChartLegend({ items, className, ...props }: ChartLegendProps) {
  return (
    <ul
      data-slot="chart-legend"
      {...props}
      className={cn('flex flex-wrap items-center gap-x-4 gap-y-1.5', className)}
    >
      {items.map((item) => (
        <li key={item.label} className="flex min-w-0 items-center gap-1.5">
          <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-xs"
            style={{ backgroundColor: item.color }}
          />
          <span className="truncate text-sm leading-5 font-medium text-fg-muted">{item.label}</span>
        </li>
      ))}
    </ul>
  )
}

const NON_ID_CHARACTERS = /[^a-zA-Z0-9_-]/g

export interface ChartCursorLineProps {
  /** Supplied by Recharts for line and area charts: the top and bottom of the plot at the hovered point. */
  points?: ReadonlyArray<{ x: number; y: number }>
}

/**
 * Hover cursor for line and area charts: a 2px vertical line fading in from the top.
 * Use as `<Tooltip cursor={<ChartCursorLine />} />`.
 */
export function ChartCursorLine({ points }: ChartCursorLineProps) {
  const gradientId = `chart-cursor-${useId().replace(NON_ID_CHARACTERS, '')}`
  const start = points?.[0]
  const end = points?.[1]
  if (!start || !end) return null

  const top = Math.min(start.y, end.y)
  const height = Math.abs(end.y - start.y)

  return (
    <g aria-hidden="true" pointerEvents="none">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={chartColors.cursor} stopOpacity={0} />
          <stop offset="100%" stopColor={chartColors.cursor} stopOpacity={1} />
        </linearGradient>
      </defs>
      <rect x={start.x - 1} y={top} width={2} height={height} fill={`url(#${gradientId})`} />
    </g>
  )
}
