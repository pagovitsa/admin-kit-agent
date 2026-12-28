'use client'

import { Separator as AriaSeparator, type SeparatorProps } from 'react-aria-components'

import { cn } from '@/lib/cn'

/** Thin rule between groups of content. Vertical separators stretch to the height of their flex row. */
export function Separator({ orientation = 'horizontal', className, ...props }: SeparatorProps) {
  return (
    <AriaSeparator
      {...props}
      orientation={orientation}
      className={cn(
        'shrink-0 border-none bg-line',
        orientation === 'vertical' ? 'w-px self-stretch' : 'h-px w-full',
        className,
      )}
    />
  )
}
