'use client'

import { cn } from '@/lib/cn'
import type { ReactNode } from 'react'
import { Button } from './button'
import { Tooltip, TooltipTrigger } from './tooltip'

/** Noninteractive profile details. Keyboard focus also opens the card. */
export function HoverCard({
  className,
  label,
  children,
}: {
  className?: string
  label: string
  children: ReactNode
}) {
  return (
    <TooltipTrigger delay={250} closeDelay={180}>
      <Button variant="ghost">{label}</Button>
      <Tooltip className={cn('w-64 p-4 text-sm leading-5', className)}>{children}</Tooltip>
    </TooltipTrigger>
  )
}
