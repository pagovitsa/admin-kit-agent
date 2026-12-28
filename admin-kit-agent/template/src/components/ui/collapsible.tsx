'use client'

import {
  Button as AriaButton,
  Disclosure,
  DisclosurePanel,
  composeRenderProps,
  type ButtonProps as AriaButtonProps,
  type DisclosurePanelProps,
  type DisclosureProps,
} from 'react-aria-components'

import { cn } from '@/lib/cn'

/**
 * One show/hide region with almost no styling of its own (sidebar nav groups, "Advanced" sections).
 * The root is a `group/collapsible` carrying `data-expanded`, so children can react to the state,
 * e.g. a chevron with `group-data-expanded/collapsible:rotate-90`.
 */
export function Collapsible({ className, ...props }: DisclosureProps) {
  return (
    <Disclosure
      {...props}
      className={composeRenderProps(className, (value) => cn('group/collapsible', value))}
    />
  )
}

/** The button that toggles the panel. Style it at the call site; only the focus halo is built in. */
export function CollapsibleTrigger({ className, ...props }: Omit<AriaButtonProps, 'slot'>) {
  return (
    <AriaButton
      {...props}
      slot="trigger"
      className={composeRenderProps(className, (value) =>
        cn(
          'flex w-full min-w-0 items-center text-left outline-none',
          'transition-[background-color,color,box-shadow] duration-150',
          'data-focus-visible:ring-4 data-focus-visible:ring-brand/20',
          'data-disabled:text-fg-disabled',
          value,
        ),
      )}
    />
  )
}

/** The region that opens and closes; its height animates over 300ms. Pad the content, not the panel. */
export function CollapsiblePanel({ className, ...props }: DisclosurePanelProps) {
  return (
    <DisclosurePanel
      {...props}
      className={composeRenderProps(className, (value) =>
        cn(
          'h-(--disclosure-panel-height) overflow-clip transition-[height] duration-300 ease-out',
          value,
        ),
      )}
    />
  )
}
