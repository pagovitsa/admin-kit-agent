'use client'

import { Pie, PieChart, Tooltip } from 'recharts'

import { ChartContainer, ChartLegend, ChartTooltipCard, chartColors } from '@/components/ui/chart'
import { formatNumber, formatPercent } from '@/lib/format'

import { pickingTarget, sessionsByDevice, storage } from '../data'

const deviceColors = [chartColors.primary, chartColors.secondary, chartColors.tertiary]

const deviceSlices = sessionsByDevice.map((slice, index) => ({
  ...slice,
  fill: deviceColors[index % deviceColors.length],
}))

const deviceLegend = deviceSlices.map((slice) => ({
  label: slice.device,
  color: slice.fill ?? chartColors.idle,
}))

const totalSessions = sessionsByDevice.reduce((sum, slice) => sum + slice.sessions, 0)

function formatSessions(value: number): string {
  return `${formatNumber(value)} (${formatPercent(value / totalSessions, { maximumFractionDigits: 0 })})`
}

/** Donut with the total in the centre and an HTML legend underneath. */
export function DeviceDonutChart() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-full">
        <ChartContainer
          height={240}
          label={`Sessions by device, ${formatNumber(totalSessions)} in total: ${sessionsByDevice
            .map(
              (slice) =>
                `${slice.device} ${formatPercent(slice.sessions / totalSessions, { maximumFractionDigits: 0 })}`,
            )
            .join(', ')}.`}
        >
          <PieChart>
            <Tooltip content={<ChartTooltipCard formatValue={formatSessions} />} />
            <Pie
              data={deviceSlices}
              dataKey="sessions"
              nameKey="device"
              innerRadius={82}
              outerRadius={100}
              startAngle={90}
              endAngle={-270}
              paddingAngle={2}
              cornerRadius={6}
              stroke="none"
            />
          </PieChart>
        </ChartContainer>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
        >
          <span className="text-xl leading-7 font-semibold text-fg tabular-nums">
            {formatNumber(totalSessions)}
          </span>
          <span className="text-sm leading-5 text-fg-subtle">Sessions</span>
        </div>
      </div>
      <ChartLegend items={deviceLegend} className="justify-center" />
    </div>
  )
}

const pickedShare = pickingTarget.picked / pickingTarget.target

const gaugeSlices = [
  { name: 'Picked', value: pickingTarget.picked, fill: chartColors.primary },
  {
    name: 'Remaining',
    value: Math.max(0, pickingTarget.target - pickingTarget.picked),
    fill: chartColors.track,
  },
]

/** Half gauge: progress toward a target, with the figure under the arc. */
export function PickingGaugeChart() {
  return (
    <div className="relative">
      <ChartContainer
        height={200}
        label={`Units picked today: ${formatNumber(pickingTarget.picked)} of ${formatNumber(pickingTarget.target)}, ${formatPercent(pickedShare, { maximumFractionDigits: 0 })} of the target.`}
      >
        <PieChart margin={{ top: 0, right: 0, bottom: 8, left: 0 }}>
          <Pie
            data={gaugeSlices}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="100%"
            startAngle={180}
            endAngle={0}
            innerRadius={110}
            outerRadius={145}
            paddingAngle={2}
            cornerRadius={6}
            stroke="none"
            isAnimationActive={false}
          />
        </PieChart>
      </ChartContainer>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-3 flex flex-col items-center"
      >
        <span className="text-xl leading-7 font-semibold text-fg tabular-nums">
          {formatPercent(pickedShare, { maximumFractionDigits: 0 })}
        </span>
        <span className="text-sm leading-5 text-fg-subtle tabular-nums">
          {formatNumber(pickingTarget.picked)} of {formatNumber(pickingTarget.target)} units
        </span>
      </div>
    </div>
  )
}

const storageSlices = [
  { name: 'Used', value: storage.used, fill: chartColors.primary },
  { name: 'Free', value: storage.total - storage.used, fill: chartColors.track },
]

const storageLegend = [
  { label: 'Used', color: chartColors.primary },
  { label: 'Free', color: chartColors.track },
]

function formatGigabytes(value: number): string {
  return `${formatNumber(value)} GB`
}

/** Two-part ring: one value against its remainder. */
export function StorageRingChart() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative w-full">
        <ChartContainer
          height={240}
          label={`Workspace storage: ${storage.used} GB used of ${storage.total} GB, ${storage.total - storage.used} GB free.`}
        >
          <PieChart>
            <Tooltip content={<ChartTooltipCard formatValue={formatGigabytes} />} />
            <Pie
              data={storageSlices}
              dataKey="value"
              nameKey="name"
              innerRadius={70}
              outerRadius={100}
              startAngle={90}
              endAngle={-270}
              stroke="none"
            />
          </PieChart>
        </ChartContainer>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
        >
          <span className="text-xl leading-7 font-semibold text-fg tabular-nums">
            {formatPercent(storage.used / storage.total, { maximumFractionDigits: 0 })}
          </span>
          <span className="text-sm leading-5 text-fg-subtle">Used</span>
        </div>
      </div>
      <ChartLegend items={storageLegend} className="justify-center" />
    </div>
  )
}
