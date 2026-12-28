'use client'

import { useQuery } from '@tanstack/react-query'
import { MonitorSmartphone } from 'lucide-react'

import type { CsvRows } from '@/components/widgets/download-csv'
import { DonutBreakdown, DonutBreakdownSkeleton } from '@/components/widgets/donut-breakdown'
import { WidgetCard } from '@/components/widgets/widget-card'
import type { DeviceShare, Simulation } from '@/services/analytics'
import { devicesQueryOptions } from '@/services/analytics/queries'

const emptyContent = {
  icon: <MonitorSmartphone strokeWidth={1.5} />,
  title: 'No device data yet',
  description: 'The split between desktop, mobile and tablet appears after the first visits.',
}

function hasNoDevices(devices: DeviceShare[]): boolean {
  return devices.length === 0
}

function toCsv(devices: DeviceShare[]): CsvRows {
  return [['Device', 'Visitors'], ...devices.map((device) => [device.label, device.value])]
}

/** Visitors by device type. */
export function DevicesUsed({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(devicesQueryOptions({ simulate }))

  return (
    <WidgetCard
      title="Devices used"
      query={query}
      isEmpty={hasNoDevices}
      skeleton={<DonutBreakdownSkeleton />}
      empty={emptyContent}
      csv={{ filename: 'devices.csv', rows: toCsv }}
    >
      {(devices) => <DonutBreakdown slices={devices} totalLabel="Visitors" />}
    </WidgetCard>
  )
}
