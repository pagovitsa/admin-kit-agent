import type { ReactNode } from 'react'

import { cn } from '@/lib/cn'

/**
 * Title row of every page: h1 (and optional description) on the left, breadcrumbs or actions
 * on the right. On small screens the right slot sits above the title.
 */
export function PageHeader({
  title,
  description,
  children,
  className,
}: {
  title: string
  description?: string
  /** Right-hand slot: usually <Breadcrumbs>, sometimes page actions. */
  children?: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col-reverse items-start justify-between gap-3 px-2 sm:flex-row sm:items-center lg:px-6',
        className,
      )}
    >
      <div className="min-w-0">
        <h1 className="text-[28px] leading-8 font-medium text-balance text-fg">{title}</h1>
        {description ? (
          <p className="mt-1 text-sm leading-5 text-fg-subtle">{description}</p>
        ) : null}
      </div>
      {children}
    </div>
  )
}

/** Vertical stack that holds a page: header first, then PageContent. */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mt-6 space-y-5', className)}>{children}</div>
}

/** Gutters and 20px rhythm for a page's cards. */
export function PageContent({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('space-y-5 px-2 lg:px-6', className)}>{children}</div>
}
