'use client'

import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts'

import {
  ChartContainer,
  ChartLegend,
  ChartTooltipCard,
  chartAxisProps,
  chartColors,
  chartGridProps,
  chartMargin,
} from '@/components/ui/chart'
import { formatCurrency } from '@/lib/format'

import { salesByChannel, unitsByCategory, weeklySignups } from '../data'

function formatCompactCurrency(value: number): string {
  return formatCurrency(value, { compact: true })
}

function formatWholeCurrency(value: number): string {
  return formatCurrency(value, { maximumFractionDigits: 0 })
}

/** One series in the idle colour; the hovered bar takes the primary colour. */
export function SignupsBarChart() {
  return (
    <ChartContainer
      height={270}
      label="New accounts by weekday. Friday is the busiest day with 214, Sunday the quietest with 83."
    >
      <BarChart data={weeklySignups} margin={chartMargin}>
        <CartesianGrid {...chartGridProps} />
        <XAxis dataKey="day" {...chartAxisProps} />
        <YAxis {...chartAxisProps} width={40} />
        <Tooltip cursor={false} content={<ChartTooltipCard />} />
        <Bar
          dataKey="signups"
          name="New accounts"
          fill={chartColors.idle}
          activeBar={{ fill: chartColors.primary }}
          barSize={20}
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ChartContainer>
  )
}

const channelLegend = [
  { label: 'Online', color: chartColors.primary },
  { label: 'Wholesale', color: chartColors.secondary },
]

/** Two series stacked into one bar per month; only the top segment has rounded corners. */
export function ChannelStackedBarChart() {
  return (
    <div className="flex flex-col gap-5">
      <ChartLegend items={channelLegend} />
      <ChartContainer
        height={270}
        label="Sales per month by channel. Online stays the larger share; the total grows from $18,400 in January to $34,600 in August."
      >
        <BarChart data={salesByChannel} margin={chartMargin}>
          <CartesianGrid {...chartGridProps} />
          <XAxis dataKey="month" {...chartAxisProps} />
          <YAxis {...chartAxisProps} width={48} tickFormatter={formatCompactCurrency} />
          <Tooltip
            cursor={false}
            content={<ChartTooltipCard formatValue={formatWholeCurrency} />}
          />
          <Bar
            dataKey="online"
            name="Online"
            stackId="channel"
            fill={chartColors.primary}
            barSize={20}
          />
          <Bar
            dataKey="wholesale"
            name="Wholesale"
            stackId="channel"
            fill={chartColors.secondary}
            barSize={20}
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ChartContainer>
    </div>
  )
}

/** Horizontal bars for ranked categories, where the names need room. */
export function CategoryBarChart() {
  return (
    <ChartContainer
      height={270}
      label="Units sold this quarter by category. Accessories lead with 2,310 units; lighting is last with 760."
    >
      <BarChart data={unitsByCategory} layout="vertical" margin={chartMargin}>
        <CartesianGrid strokeDasharray={chartGridProps.strokeDasharray} horizontal={false} />
        <XAxis type="number" {...chartAxisProps} />
        <YAxis type="category" dataKey="category" {...chartAxisProps} width={88} />
        <Tooltip cursor={false} content={<ChartTooltipCard />} />
        <Bar
          dataKey="units"
          name="Units sold"
          fill={chartColors.idle}
          activeBar={{ fill: chartColors.primary }}
          barSize={20}
          radius={[0, 4, 4, 0]}
        />
      </BarChart>
    </ChartContainer>
  )
}
