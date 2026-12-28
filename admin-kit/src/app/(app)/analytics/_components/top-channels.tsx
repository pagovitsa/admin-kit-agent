'use client'

import { useQuery } from '@tanstack/react-query'
import type { ColumnDef } from '@tanstack/react-table'
import { Waypoints } from 'lucide-react'

import type { CsvRows } from '@/components/widgets/download-csv'
import { TableCard } from '@/components/widgets/table-card'
import { formatDuration, formatNumber, formatPercent } from '@/lib/format'
import type { ChannelTraffic, Simulation } from '@/services/analytics'
import { topChannelsQueryOptions } from '@/services/analytics/queries'

const columns: ColumnDef<ChannelTraffic>[] = [
  {
    accessorKey: 'channel',
    header: 'Channel',
    cell: ({ row }) => (
      <span className="font-medium whitespace-nowrap text-fg">{row.original.channel}</span>
    ),
  },
  {
    accessorKey: 'visitors',
    header: 'Visitors',
    meta: { align: 'end' },
    cell: ({ row }) => formatNumber(row.original.visitors),
  },
  {
    accessorKey: 'bounceRate',
    header: 'Bounce rate',
    meta: { align: 'end' },
    cell: ({ row }) => formatPercent(row.original.bounceRate),
  },
  {
    accessorKey: 'avgVisitSeconds',
    header: 'Avg. visit',
    meta: { align: 'end' },
    cell: ({ row }) => (
      <span className="whitespace-nowrap">{formatDuration(row.original.avgVisitSeconds)}</span>
    ),
  },
  {
    accessorKey: 'conversionRate',
    header: 'Conversion',
    meta: { align: 'end' },
    cell: ({ row }) => formatPercent(row.original.conversionRate),
  },
]

const emptyContent = {
  icon: <Waypoints strokeWidth={1.5} />,
  title: 'No channels yet',
  description: 'Search, social, email and referral traffic is compared here once visits come in.',
}

function getChannelId(channel: ChannelTraffic): string {
  return channel.id
}

function toCsv(channels: ChannelTraffic[]): CsvRows {
  return [
    ['Channel', 'Visitors', 'Bounce rate', 'Average visit (s)', 'Conversion rate'],
    ...channels.map((channel) => [
      channel.channel,
      channel.visitors,
      channel.bounceRate,
      channel.avgVisitSeconds,
      channel.conversionRate,
    ]),
  ]
}

/** Traffic channels compared by visitors, bounce rate, visit time and conversion. */
export function TopChannels({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(topChannelsQueryOptions({ simulate }))

  return (
    <TableCard
      title="Top channels"
      query={query}
      columns={columns}
      getRowId={getChannelId}
      csv={{ filename: 'top-channels.csv', rows: toCsv }}
      empty={emptyContent}
    />
  )
}
