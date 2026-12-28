'use client'

import {
  Tooltip as AriaTooltip,
  TooltipTrigger as AriaTooltipTrigger,
  composeRenderProps,
  type TooltipProps as AriaTooltipProps,
  type TooltipTriggerComponentProps,
} from 'react-aria-components'

import { cn } from '@/lib/cn'

/**
 * Connects a focusable trigger (first child) with a Tooltip (second child).
 * Tooltips do not show on touch, so never put information there that exists nowhere else.
 */
export function TooltipTrigger(props: TooltipTriggerComponentProps) {
  return <AriaTooltipTrigger {...props} />
}

/** Short hint for a control, shown on hover and keyboard focus. Text only, no interactive content. */
export function Tooltip({ className, offset = 6, ...props }: AriaTooltipProps) {
  return (
    <AriaTooltip
      offset={offset}
      {...props}
      className={composeRenderProps(className, (value) =>
        cn(
          'max-w-xs rounded-lg border border-line-overlay bg-tooltip px-2.5 py-1.5 text-xs leading-4 font-medium text-fg shadow-md duration-150',
          'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-95',
          'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-95',
          'data-[placement=top]:origin-bottom data-[placement=top]:data-entering:slide-in-from-bottom-1 data-[placement=top]:data-exiting:slide-out-to-bottom-1',
          'data-[placement=bottom]:origin-top data-[placement=bottom]:data-entering:slide-in-from-top-1 data-[placement=bottom]:data-exiting:slide-out-to-top-1',
          'data-[placement=left]:origin-right data-[placement=left]:data-entering:slide-in-from-right-1 data-[placement=left]:data-exiting:slide-out-to-right-1',
          'data-[placement=right]:origin-left data-[placement=right]:data-entering:slide-in-from-left-1 data-[placement=right]:data-exiting:slide-out-to-left-1',
          value,
        ),
      )}
    />
  )
}
