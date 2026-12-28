'use client'

import { useQuery } from '@tanstack/react-query'
import {
  ChartNoAxesColumn,
  CircleDollarSign,
  MousePointerClick,
  ShoppingBag,
  UserPlus,
  type LucideIcon,
} from 'lucide-react'

import { Card } from '@/components/ui/card'
import { EmptyState, ErrorState } from '@/components/ui/empty-state'
import { StatCard, type StatAccent } from '@/components/ui/stat-card'
import { formatCurrency, formatNumber, formatPercent } from '@/lib/format'
import type { Kpi, KpiId, Simulation } from '@/services/dashboard'
import { kpisQueryOptions } from '@/services/dashboard/queries'

import { Delta } from '@/components/widgets/delta'
import { KpiRowSkeleton, kpiGridStyles } from './skeleton'

const presentation: Record<KpiId, { icon: LucideIcon; accent: StatAccent }> = {
  revenue: { icon: CircleDollarSign, accent: 'green' },
  orders: { icon: ShoppingBag, accent: 'blue' },
  customers: { icon: UserPlus, accent: 'orange' },
  conversion: { icon: MousePointerClick, accent: 'purple' },
}

function formatKpi({ value, format }: Kpi): string {
  if (format === 'currency') return formatCurrency(value)
  if (format === 'percent') return formatPercent(value, { maximumFractionDigits: 2 })
  return formatNumber(value)
}

function KpiCard({ kpi }: { kpi: Kpi }) {
  const { icon: Icon, accent } = presentation[kpi.id]
  return (
    <StatCard
      icon={<Icon strokeWidth={1.5} />}
      accent={accent}
      label={kpi.label}
      value={formatKpi(kpi)}
      delta={<Delta value={kpi.delta} />}
    />
  )
}

/** Four headline figures for the current month, each with its change against last month. */
export function KpiRow({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(kpisQueryOptions({ simulate }))

  if (query.isPending) return <KpiRowSkeleton />

  if (query.isError) {
    return (
      <Card>
        <ErrorState
          titleAs="h2"
          title="Key figures are unavailable"
          message="Revenue, orders, customers and conversion could not be loaded. Try again in a moment."
          onRetry={() => void query.refetch()}
          isRetrying={query.isFetching}
        />
      </Card>
    )
  }

  if (query.data.length === 0) {
    return (
      <Card>
        <EmptyState
          titleAs="h2"
          icon={<ChartNoAxesColumn strokeWidth={1.5} />}
          title="No key figures yet"
          description="Revenue, orders and conversion appear here after your first sale this month."
        />
      </Card>
    )
  }

  return (
    <div className={kpiGridStyles}>
      {query.data.map((kpi) => (
        <KpiCard key={kpi.id} kpi={kpi} />
      ))}
    </div>
  )
}
