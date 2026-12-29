import { cn } from '@/lib/cn'
import type { ReactNode } from 'react'

export function Item({
  className,
  title,
  description,
  media,
  actions,
}: {
  className?: string
  title: ReactNode
  description?: ReactNode
  media?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-3 rounded-xl border border-line p-4',
        className,
      )}
    >
      {media}
      <div className="min-w-0 flex-1 wrap-anywhere">
        <div className="text-sm font-medium">{title}</div>
        {description != null && <div className="text-sm text-fg-muted">{description}</div>}
      </div>
      {actions}
    </div>
  )
}
