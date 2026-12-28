'use client'

import { useId } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Pie,
  PieChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import {
  ChartContainer,
  ChartCursorLine,
  ChartTooltipCard,
  chartAxisProps,
  chartColors,
  chartGridProps,
  chartMargin,
} from '@/components/ui/chart'
import { formatNumber } from '@/lib/format'

import { useReducedMotion } from './use-reduced-motion'

/** Height of every cartesian dashboard chart; its skeleton uses the same number. */
export const PLOT_HEIGHT = 270
/** Height of the dashboard donut. */
export const DONUT_HEIGHT = 200

const NON_ID_CHARACTERS = /[^a-zA-Z0-9_-]/g
const FITTED_DOMAIN = ['auto', 'auto'] as const
const SERIES_COLORS = [chartColors.primary, chartColors.secondary] as const

export interface ChartSeries {
  /** Property of each data row that holds this series' number. */
  key: string
  /** Shown in the tooltip and the legend. */
  name: string
}

export interface SeriesChartProps {
  /** One row per category; each row holds the category under `xKey` and one number per series. */
  data: ReadonlyArray<object>
  xKey: string
  /** One or two series: the first is the primary colour, the second the secondary. */
  series: readonly [ChartSeries] | readonly [ChartSeries, ChartSeries]
  /** Text alternative: what the chart shows and the takeaway. */
  label: string
  /** Formats tooltip values. Defaults to `formatNumber`. */
  formatValue?: (value: number) => string
  /** Formats axis ticks. Defaults to compact numbers. */
  formatTick?: (value: number) => string
}

export interface SeriesAreaChartProps extends SeriesChartProps {
  /** `zero` starts the value axis at 0 (default, for amounts); `fit` zooms to the data (prices, balances). */
  yScale?: 'zero' | 'fit'
}

function formatCompactTick(value: number): string {
  return formatNumber(value, { compact: true })
}

/** Area chart with one or two series. Import it through `lazy-charts` so Recharts loads on demand. */
export function SeriesAreaChart({
  data,
  xKey,
  series,
  label,
  formatValue,
  formatTick,
  yScale = 'zero',
}: SeriesAreaChartProps) {
  const id = useId().replace(NON_ID_CHARACTERS, '')
  const reducedMotion = useReducedMotion()

  return (
    <ChartContainer label={label} height={PLOT_HEIGHT}>
      <AreaChart data={data} margin={chartMargin}>
        <defs>
          {series.map((entry, index) => (
            <linearGradient key={entry.key} id={`${id}-${entry.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={SERIES_COLORS[index]} stopOpacity={0.2} />
              <stop offset="95%" stopColor={SERIES_COLORS[index]} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid {...chartGridProps} />
        <XAxis dataKey={xKey} {...chartAxisProps} minTickGap={16} />
        <YAxis
          {...chartAxisProps}
          width={52}
          tickFormatter={formatTick ?? formatCompactTick}
          domain={yScale === 'fit' ? FITTED_DOMAIN : undefined}
        />
        <Tooltip
          content={<ChartTooltipCard formatValue={formatValue} />}
          cursor={<ChartCursorLine />}
          isAnimationActive={!reducedMotion}
        />
        {series
          .map((entry, index) => (
            <Area
              key={entry.key}
              type="monotone"
              dataKey={entry.key}
              name={entry.name}
              stroke={SERIES_COLORS[index]}
              strokeWidth={2}
              fill={`url(#${id}-${entry.key})`}
              dot={false}
              activeDot={{
                r: 5,
                stroke: SERIES_COLORS[index],
                strokeWidth: 2,
                fill: 'var(--color-card)',
              }}
              isAnimationActive={!reducedMotion}
              animationDuration={400}
            />
          ))
          .reverse()}
      </AreaChart>
    </ChartContainer>
  )
}

/** Grouped bar chart with one or two series. Import it through `lazy-charts`. */
export function SeriesBarChart({
  data,
  xKey,
  series,
  label,
  formatValue,
  formatTick,
}: SeriesChartProps) {
  const reducedMotion = useReducedMotion()

  return (
    <ChartContainer label={label} height={PLOT_HEIGHT}>
      <BarChart data={data} margin={chartMargin} barGap={4}>
        <CartesianGrid {...chartGridProps} />
        <XAxis dataKey={xKey} {...chartAxisProps} />
        <YAxis {...chartAxisProps} width={44} tickFormatter={formatTick ?? formatCompactTick} />
        <Tooltip
          cursor={{ fill: chartColors.track }}
          content={<ChartTooltipCard formatValue={formatValue} />}
          isAnimationActive={!reducedMotion}
        />
        {series.map((entry, index) => (
          <Bar
            key={entry.key}
            dataKey={entry.key}
            name={entry.name}
            fill={SERIES_COLORS[index]}
            maxBarSize={series.length === 1 ? 20 : 12}
            radius={[4, 4, 0, 0]}
            isAnimationActive={!reducedMotion}
            animationDuration={400}
          />
        ))}
      </BarChart>
    </ChartContainer>
  )
}

export interface DonutSlice {
  label: string
  value: number
  /** A value from `chartColors`. */
  fill: string
}

export interface DonutChartProps {
  slices: ReadonlyArray<DonutSlice>
  /** Text alternative: the breakdown in words. */
  label: string
  formatValue?: (value: number) => string
}

/** Ring of up to four slices. Import it through `lazy-charts`; put the total over its centre. */
export function DonutChart({ slices, label, formatValue }: DonutChartProps) {
  const reducedMotion = useReducedMotion()

  return (
    <ChartContainer label={label} height={DONUT_HEIGHT}>
      <PieChart>
        <Tooltip
          content={<ChartTooltipCard formatValue={formatValue} />}
          isAnimationActive={!reducedMotion}
        />
        <Pie
          data={[...slices]}
          dataKey="value"
          nameKey="label"
          innerRadius={70}
          outerRadius={92}
          startAngle={90}
          endAngle={-270}
          paddingAngle={2}
          cornerRadius={6}
          stroke="none"
          isAnimationActive={!reducedMotion}
          animationDuration={400}
        />
      </PieChart>
    </ChartContainer>
  )
}
