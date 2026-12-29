import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
export function Bubble({
  className,
  children,
  outgoing = false,
}: {
  className?: string
  children: ReactNode
  outgoing?: boolean
}) {
  return (
    <div
      className={cn(
        'w-fit max-w-full rounded-2xl px-4 py-2 text-sm leading-6 wrap-anywhere',
        outgoing
          ? 'ms-auto rounded-ee-sm bg-brand text-on-brand'
          : 'rounded-es-sm bg-muted text-fg',
        className,
      )}
    >
      {children}
    </div>
  )
}
