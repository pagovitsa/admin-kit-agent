import { Skeleton } from '@/components/ui/skeleton'

const GRID_LINES = [0, 1, 2, 3, 4] as const

/** Placeholder with the 270px height of the dashboard area and bar charts: dashed grid and a faint area. */
export function PlotSkeleton({
  curve = 'M0 76 C 10 72, 22 64, 32 66 S 50 48, 60 50 S 78 34, 88 30 S 96 22, 100 18 L 100 100 L 0 100 Z',
}: { curve?: string } = {}) {
  return (
    <div aria-hidden="true" className="relative h-[270px] w-full overflow-hidden">
      <div className="absolute inset-x-0 top-2 bottom-7 flex flex-col justify-between">
        {GRID_LINES.map((line) => (
          <div key={line} className="border-t border-dashed border-line" />
        ))}
      </div>
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-x-0 top-2 h-[calc(100%-2.25rem)] w-full animate-skeleton fill-skeleton"
      >
        <path d={curve} />
      </svg>
    </div>
  )
}

/** Placeholder with the 200px height of the dashboard donut: a ring. */
export function DonutSkeleton() {
  return (
    <div aria-hidden="true" className="flex h-[200px] w-full items-center justify-center">
      <div className="size-[184px] animate-skeleton rounded-full border-[22px] border-skeleton" />
    </div>
  )
}

/** Placeholder rows for a donut legend: swatch, label, value. */
export function DonutLegendSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <ul aria-hidden="true" className="flex w-full flex-col gap-3">
      {Array.from({ length: rows }, (_, index) => (
        <li key={index} className="flex h-5 items-center gap-2">
          <Skeleton className="size-2 rounded-xs" />
          <Skeleton className="w-24" />
          <Skeleton className="ms-auto w-16" />
        </li>
      ))}
    </ul>
  )
}
