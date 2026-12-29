'use client'

import { cn } from '@/lib/cn'
import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { Collapsible, CollapsibleTrigger, CollapsiblePanel } from './collapsible'

/** A user-visible activity log with expandable details. */
export function Trace({
  className,
  title,
  children,
}: {
  className?: string
  title: string
  children: ReactNode
}) {
  return (
    <Collapsible className={cn('rounded-lg border border-line text-sm', className)}>
      <CollapsibleTrigger className="gap-2 p-3 font-medium">
        <ChevronRight
          aria-hidden="true"
          size={16}
          className="group-data-expanded/collapsible:rotate-90"
        />
        {title}
      </CollapsibleTrigger>
      <CollapsiblePanel className="px-4 pb-4 text-fg-muted">{children}</CollapsiblePanel>
    </Collapsible>
  )
}
