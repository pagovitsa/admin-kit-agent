import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { Bubble } from './bubble'

export function Message({
  className,
  author,
  avatar,
  children,
  footer,
  outgoing = false,
}: {
  className?: string
  author: string
  avatar?: ReactNode
  children: ReactNode
  footer?: ReactNode
  outgoing?: boolean
}) {
  return (
    <article
      aria-label={author}
      className={cn('flex gap-2', outgoing && 'flex-row-reverse', className)}
    >
      {avatar}
      <div className="min-w-0 flex-1 space-y-1">
        <header className={cn('text-xs font-medium text-fg-muted', outgoing && 'text-end')}>
          {author}
        </header>
        <Bubble outgoing={outgoing}>{children}</Bubble>
        {footer && (
          <footer className={cn('text-xs text-fg-muted', outgoing && 'text-end')}>{footer}</footer>
        )}
      </div>
    </article>
  )
}
