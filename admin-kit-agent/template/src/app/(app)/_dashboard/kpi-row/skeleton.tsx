import { StatCardSkeleton } from '@/components/ui/stat-card'

const PLACEHOLDERS = ['revenue', 'orders', 'customers', 'conversion'] as const

export const kpiGridStyles = 'grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4'

/** Four tiles with the same boxes as the loaded KPI row. */
export function KpiRowSkeleton() {
  return (
    <div className={kpiGridStyles}>
      <p role="status" className="sr-only">
        Loading key figures…
      </p>
      {PLACEHOLDERS.map((id) => (
        <StatCardSkeleton key={id} />
      ))}
    </div>
  )
}
