'use client'

import { useId } from 'react'
import { Area, AreaChart, CartesianGrid, Line, LineChart, Tooltip, XAxis, YAxis } from 'recharts'

import {
  ChartContainer,
  ChartCursorLine,
  ChartLegend,
  ChartTooltipCard,
  chartAxisProps,
  chartColors,
  chartGridProps,
  chartMargin,
} from '@/components/ui/chart'
import { formatCurrency, formatNumber } from '@/lib/format'

import { monthlyRevenue, ordersComparison, replyTimes } from '../data'

const NON_ID_CHARACTERS = /[^a-zA-Z0-9_-]/g

/** SVG ids must be unique per chart, or two gradients on one page would collide. */
function useGradientId(prefix: string): string {
  return `${prefix}-${useId().replace(NON_ID_CHARACTERS, '')}`
}

function formatCompactCurrency(value: number): string {
  return formatCurrency(value, { compact: true })
}

function formatWholeCurrency(value: number): string {
  return formatCurrency(value, { maximumFractionDigits: 0 })
}

function formatHours(value: number): string {
  return `${formatNumber(value, { maximumFractionDigits: 1 })} h`
}

const activeDot = (color: string) => ({
  r: 5,
  stroke: color,
  strokeWidth: 2,
  fill: 'var(--color-card)',
})

/** Single series as an area with a fading fill, a cursor line and a tooltip. */
export function RevenueAreaChart() {
  const gradientId = useGradientId('revenue-fill')

  return (
    <ChartContainer
      height={270}
      label="Net revenue by month, rising from $18,400 in January to $47,300 in December."
    >
      <AreaChart data={monthlyRevenue} margin={chartMargin}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={chartColors.primary} stopOpacity={0.2} />
            <stop offset="95%" stopColor={chartColors.primary} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid {...chartGridProps} />
        <XAxis dataKey="month" {...chartAxisProps} />
        <YAxis {...chartAxisProps} width={48} tickFormatter={formatCompactCurrency} />
        <Tooltip
          cursor={<ChartCursorLine />}
          content={<ChartTooltipCard formatValue={formatWholeCurrency} />}
        />
        <Area
          type="monotone"
          dataKey="revenue"
          name="Net revenue"
          stroke={chartColors.primary}
          strokeWidth={2}
          fill={`url(#${gradientId})`}
          dot={false}
          activeDot={activeDot(chartColors.primary)}
        />
      </AreaChart>
    </ChartContainer>
  )
}

const comparisonLegend = [
  { label: 'This year', color: chartColors.primary },
  { label: 'Last year', color: chartColors.secondary },
]

/** Two series compared: this year as a filled area, last year as a plain line, with an HTML legend. */
export function OrdersComparisonChart() {
  const gradientId = useGradientId('orders-fill')

  return (
    <div className="flex flex-col gap-5">
      <ChartLegend items={comparisonLegend} />
      <ChartContainer
        height={270}
        label="Orders per month, this year against last year. This year is higher in every month and ends at 781 against 648."
      >
        <AreaChart data={ordersComparison} margin={chartMargin}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={chartColors.primary} stopOpacity={0.2} />
              <stop offset="95%" stopColor={chartColors.primary} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid {...chartGridProps} />
          <XAxis dataKey="month" {...chartAxisProps} />
          <YAxis {...chartAxisProps} width={40} />
          <Tooltip cursor={<ChartCursorLine />} content={<ChartTooltipCard />} />
          <Area
            type="monotone"
            dataKey="lastYear"
            name="Last year"
            stroke={chartColors.secondary}
            strokeWidth={2}
            fill="transparent"
            dot={false}
            activeDot={activeDot(chartColors.secondary)}
          />
          <Area
            type="monotone"
            dataKey="thisYear"
            name="This year"
            stroke={chartColors.primary}
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            dot={false}
            activeDot={activeDot(chartColors.primary)}
          />
        </AreaChart>
      </ChartContainer>
    </div>
  )
}

/** Plain line with a dot on every point, for a short series where each value matters. */
export function ReplyTimeLineChart() {
  return (
    <ChartContainer
      height={270}
      label="Median first-reply time by weekday. Fastest on Friday at 2.2 hours, slowest on Sunday at 4.9 hours."
    >
      <LineChart data={replyTimes} margin={chartMargin}>
        <CartesianGrid {...chartGridProps} />
        <XAxis dataKey="day" {...chartAxisProps} />
        <YAxis
          {...chartAxisProps}
          width={40}
          domain={[0, 6]}
          ticks={[0, 2, 4, 6]}
          tickFormatter={formatHours}
        />
        <Tooltip
          cursor={<ChartCursorLine />}
          content={<ChartTooltipCard formatValue={formatHours} />}
        />
        <Line
          type="linear"
          dataKey="hours"
          name="First reply"
          stroke={chartColors.primary}
          strokeWidth={2}
          dot={{ r: 3, strokeWidth: 2, stroke: chartColors.primary, fill: 'var(--color-card)' }}
          activeDot={activeDot(chartColors.primary)}
        />
      </LineChart>
    </ChartContainer>
  )
}
