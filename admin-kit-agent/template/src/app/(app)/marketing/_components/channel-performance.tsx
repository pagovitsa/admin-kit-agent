'use client'

import { useQuery } from '@tanstack/react-query'
import type { ColumnDef } from '@tanstack/react-table'
import { Megaphone } from 'lucide-react'

import type { CsvRows } from '@/components/widgets/download-csv'
import { TableCard } from '@/components/widgets/table-card'
import { formatCurrency, formatNumber, formatPercent } from '@/lib/format'
import type { ChannelPerformance as Channel, Simulation } from '@/services/marketing'
import { channelPerformanceQueryOptions } from '@/services/marketing/queries'

function formatWholeCurrency(value: number): string {
  return formatCurrency(value, { maximumFractionDigits: 0 })
}

const columns: ColumnDef<Channel>[] = [
  {
    accessorKey: 'channel',
    header: 'Channel',
    cell: ({ row }) => (
      <span className="font-medium whitespace-nowrap text-fg">{row.original.channel}</span>
    ),
  },
  {
    accessorKey: 'spend',
    header: 'Spend',
    meta: { align: 'end' },
    cell: ({ row }) => formatWholeCurrency(row.original.spend),
  },
  {
    accessorKey: 'clicks',
    header: 'Clicks',
    meta: { align: 'end' },
    cell: ({ row }) => formatNumber(row.original.clicks),
  },
  {
    accessorKey: 'conversionRate',
    header: 'Conv. %',
    meta: { align: 'end' },
    cell: ({ row }) => formatPercent(row.original.conversionRate),
  },
  {
    accessorKey: 'revenue',
    header: 'Revenue',
    meta: { align: 'end' },
    cell: ({ row }) => (
      <span className="font-medium text-fg">{formatWholeCurrency(row.original.revenue)}</span>
    ),
  },
]

const emptyContent = {
  icon: <Megaphone strokeWidth={1.5} />,
  title: 'No channels to compare yet',
  description: 'Spend, clicks and revenue per channel show up after your first campaign runs.',
}

function getChannelId(channel: Channel): string {
  return channel.id
}

function toCsv(channels: Channel[]): CsvRows {
  return [
    ['Channel', 'Spend', 'Clicks', 'Conversion rate', 'Revenue'],
    ...channels.map((channel) => [
      channel.channel,
      channel.spend,
      channel.clicks,
      channel.conversionRate,
      channel.revenue,
    ]),
  ]
}

/** Marketing channels compared by spend, clicks, conversion and revenue. */
export function ChannelPerformance({
  simulate,
  className,
}: {
  simulate?: Simulation
  className?: string
}) {
  const query = useQuery(channelPerformanceQueryOptions({ simulate }))

  return (
    <TableCard
      title="Channel performance"
      query={query}
      columns={columns}
      getRowId={getChannelId}
      csv={{ filename: 'channel-performance.csv', rows: toCsv }}
      empty={emptyContent}
      className={className}
    />
  )
}
