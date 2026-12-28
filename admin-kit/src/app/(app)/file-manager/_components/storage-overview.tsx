'use client'

import { Pie, PieChart } from 'recharts'

import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, chartColors } from '@/components/ui/chart'
import { formatFileSize, formatPercent } from '@/lib/format'

import { storageLimit, storageUsage } from '../data'

const categoryColors = [
  chartColors.primary,
  chartColors.secondary,
  chartColors.tertiary,
  chartColors.idle,
]

const usedBytes = storageUsage.reduce((sum, category) => sum + category.size, 0)
const freeBytes = Math.max(0, storageLimit - usedBytes)

const breakdown = [
  ...storageUsage.map((category, index) => ({
    ...category,
    fill: categoryColors[index % categoryColors.length] ?? chartColors.idle,
  })),
  { label: 'Free', size: freeBytes, fill: chartColors.track },
]

function share(size: number): string {
  return formatPercent(size / storageLimit, { maximumFractionDigits: 0 })
}

const chartLabel = `Storage: ${formatFileSize(usedBytes)} of ${formatFileSize(storageLimit)} used. ${breakdown
  .map((slice) => `${slice.label} ${share(slice.size)}`)
  .join(', ')}.`

/** Storage overview: a donut of what fills the plan's space, with the same figures listed beside it. */
export function StorageOverview() {
  return (
    <Card className="min-w-0">
      <CardHeader className="mb-4">
        <div className="min-w-0">
          <CardTitle>Storage</CardTitle>
          <CardDescription>What is using your space.</CardDescription>
        </div>
      </CardHeader>
      <div className="relative">
        <ChartContainer height={200} label={chartLabel}>
          <PieChart>
            <Pie
              data={breakdown}
              dataKey="size"
              nameKey="label"
              innerRadius={68}
              outerRadius={86}
              startAngle={90}
              endAngle={-270}
              paddingAngle={2}
              cornerRadius={6}
              stroke="none"
              isAnimationActive={false}
            />
          </PieChart>
        </ChartContainer>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
        >
          <span className="text-xl leading-7 font-semibold text-fg tabular-nums">
            {formatFileSize(usedBytes)}
          </span>
          <span className="text-sm leading-5 text-fg-subtle tabular-nums">
            of {formatFileSize(storageLimit)}
          </span>
        </div>
      </div>
      <ul className="mt-4 space-y-2.5">
        {breakdown.map((slice) => (
          <li key={slice.label} className="flex min-w-0 items-center gap-2.5 text-sm leading-5">
            <span
              aria-hidden="true"
              className="size-2.5 shrink-0 rounded-xs"
              style={{ backgroundColor: slice.fill }}
            />
            <span className="min-w-0 flex-1 truncate font-medium text-fg-muted">{slice.label}</span>
            <span className="shrink-0 text-fg tabular-nums">{formatFileSize(slice.size)}</span>
            <span className="w-10 shrink-0 text-end text-fg-subtle tabular-nums">
              {share(slice.size)}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  )
}
