import { cn } from '@/lib/cn'
import type { ReactNode } from 'react'
const styles = {
  h1: 'text-3xl font-semibold tracking-tight',
  h2: 'text-2xl font-semibold tracking-tight',
  h3: 'text-lg font-semibold',
  p: 'text-sm leading-6',
  small: 'text-xs text-fg-muted',
  blockquote: 'border-s-2 border-line ps-4 italic',
  code: 'rounded-md bg-muted px-1.5 font-mono text-sm',
}
export function Typography({
  className,
  as: Tag = 'p',
  children,
}: {
  className?: string
  as?: keyof typeof styles
  children: ReactNode
}) {
  return <Tag className={cn(styles[Tag], className)}>{children}</Tag>
}
