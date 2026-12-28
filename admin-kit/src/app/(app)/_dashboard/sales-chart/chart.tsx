'use client'

import { useId, useSyncExternalStore } from 'react'
import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts'

import {
  ChartContainer,
  ChartCursorLine,
  ChartTooltipCard,
  chartAxisProps,
  chartColors,
  chartGridProps,
  chartMargin,
} from '@/components/ui/chart'
import { formatCurrency } from '@/lib/format'
import type { SalesPoint } from '@/services/dashboard'

const NON_ID_CHARACTERS = /[^a-zA-Z0-9_-]/g
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

function subscribeToMotionPreference(onChange: () => void): () => void {
  const query = window.matchMedia(REDUCED_MOTION)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

function prefersReducedMotion(): boolean {
  return window.matchMedia(REDUCED_MOTION).matches
}

function assumeMotionAllowed(): boolean {
  return false
}

function formatAxisTick(value: number): string {
  return value === 0 ? '0' : formatCurrency(value, { compact: true })
}

function formatTooltipValue(value: number): string {
  return formatCurrency(value, { maximumFractionDigits: 0 })
}

export interface SalesAreaChartProps {
  points: SalesPoint[]
  /** Text alternative: what the chart shows and the takeaway. */
  label: string
}

/** Two-series revenue area chart, 270px tall. Loaded on demand so Recharts stays out of the first bundle. */
export function SalesAreaChart({ points, label }: SalesAreaChartProps) {
  const id = useId().replace(NON_ID_CHARACTERS, '')
  const storeGradient = `sales-store-${id}`
  const marketplaceGradient = `sales-marketplace-${id}`
  const reducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    prefersReducedMotion,
    assumeMotionAllowed,
  )

  return (
    <ChartContainer label={label} height={270}>
      <AreaChart data={points} margin={chartMargin}>
        <defs>
          <linearGradient id={storeGradient} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={chartColors.primary} stopOpacity={0.2} />
            <stop offset="95%" stopColor={chartColors.primary} stopOpacity={0} />
          </linearGradient>
          <linearGradient id={marketplaceGradient} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={chartColors.secondary} stopOpacity={0.2} />
            <stop offset="95%" stopColor={chartColors.secondary} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid {...chartGridProps} />
        <XAxis dataKey="label" {...chartAxisProps} />
        <YAxis {...chartAxisProps} width={52} tickFormatter={formatAxisTick} />
        <Tooltip
          content={<ChartTooltipCard formatValue={formatTooltipValue} />}
          cursor={<ChartCursorLine />}
          isAnimationActive={!reducedMotion}
        />
        <Area
          type="monotone"
          dataKey="marketplace"
          name="Marketplaces"
          stroke={chartColors.secondary}
          strokeWidth={2}
          fill={`url(#${marketplaceGradient})`}
          dot={false}
          activeDot={{
            r: 5,
            stroke: chartColors.secondary,
            strokeWidth: 2,
            fill: 'var(--color-card)',
          }}
          isAnimationActive={!reducedMotion}
          animationDuration={400}
        />
        <Area
          type="monotone"
          dataKey="store"
          name="Online store"
          stroke={chartColors.primary}
          strokeWidth={2}
          fill={`url(#${storeGradient})`}
          dot={false}
          activeDot={{
            r: 5,
            stroke: chartColors.primary,
            strokeWidth: 2,
            fill: 'var(--color-card)',
          }}
          isAnimationActive={!reducedMotion}
          animationDuration={400}
        />
      </AreaChart>
    </ChartContainer>
  )
}
