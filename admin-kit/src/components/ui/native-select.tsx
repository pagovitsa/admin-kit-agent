'use client'

import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'
import { controlStyles } from './field'

export function NativeSelect({
  label,
  className,
  ...props
}: ComponentProps<'select'> & { label: string }) {
  return (
    <label className="grid min-w-0 gap-1.5 text-sm font-medium text-fg-muted">
      {label}
      <select
        {...props}
        className={cn(
          controlStyles,
          'h-10 w-full px-3 focus-visible:ring-4 focus-visible:ring-brand/20 disabled:opacity-50',
          className,
        )}
      />
    </label>
  )
}
