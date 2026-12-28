import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps, CSSProperties } from 'react'

import { cn } from '@/lib/cn'

const scrollAreaVariants = cva(
  'min-h-0 min-w-0 scrollbar-thin overscroll-contain rounded-lg ring-brand/20 outline-none focus-visible:ring-4',
  {
    variants: {
      orientation: {
        vertical: 'overflow-x-hidden overflow-y-auto',
        horizontal: 'relative overflow-x-auto overflow-y-hidden',
        both: 'overflow-auto',
      },
    },
    defaultVariants: { orientation: 'vertical' },
  },
)

export interface ScrollAreaProps
  extends Omit<ComponentProps<'div'>, 'aria-label'>, VariantProps<typeof scrollAreaVariants> {
  /** Required: names the region for screen-reader users, e.g. "Recent activity". */
  'aria-label': string
  /** Height at which the content starts to scroll. A number is pixels. */
  maxHeight?: CSSProperties['maxHeight']
}

/**
 * Scroll container with a thin scrollbar. It is a named, focusable region so
 * keyboard users can scroll it with the arrow keys.
 */
export function ScrollArea({
  orientation,
  maxHeight,
  className,
  style,
  ...props
}: ScrollAreaProps) {
  return (
    <div
      role="region"
      tabIndex={0}
      data-slot="scroll-area"
      {...props}
      style={maxHeight === undefined ? style : { maxHeight, ...style }}
      className={cn(scrollAreaVariants({ orientation }), className)}
    />
  )
}
