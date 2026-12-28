'use client'

import type { ComponentProps } from 'react'
import { Group, Panel, Separator } from 'react-resizable-panels'

import { cn } from '@/lib/cn'

/** Container for resizable panels. Set `orientation` and give it a height or a sized parent. */
export function ResizableGroup({ className, ...props }: ComponentProps<typeof Group>) {
  return <Group {...props} className={cn('h-full w-full min-w-0', className)} />
}

/** One resizable region. Size it with the library's `defaultSize`, `minSize` and `maxSize`. */
export function ResizablePanel({ className, ...props }: ComponentProps<typeof Panel>) {
  return <Panel {...props} className={cn('min-h-0 min-w-0', className)} />
}

/**
 * Drag handle between two panels; also resizable with the arrow keys when focused.
 * A 1px rule in either orientation that thickens on hover and focus.
 */
export function ResizableSeparator({ className, ...props }: ComponentProps<typeof Separator>) {
  return (
    <Separator
      {...props}
      className={cn(
        'relative flex-none basis-px self-stretch bg-line outline-none',
        'transition-[background-color,box-shadow] duration-150',
        'hover:bg-line-strong focus-visible:bg-brand focus-visible:ring-4 focus-visible:ring-brand/20',
        className,
      )}
    />
  )
}
