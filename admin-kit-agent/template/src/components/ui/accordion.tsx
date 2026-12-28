'use client'

import { ChevronDown } from 'lucide-react'
import { createContext, use, type ReactNode } from 'react'
import {
  Button as AriaButton,
  Disclosure,
  DisclosureGroup,
  DisclosurePanel,
  Heading,
  composeRenderProps,
  type ButtonProps as AriaButtonProps,
  type DisclosureGroupProps,
  type DisclosurePanelProps,
  type DisclosureProps,
} from 'react-aria-components'

import { cn } from '@/lib/cn'

export type AccordionVariant = 'separated' | 'divided'

const AccordionVariantContext = createContext<AccordionVariant>('separated')

export interface AccordionProps extends DisclosureGroupProps {
  /** `separated`: each item is its own bordered card (default). `divided`: one list with rules between items. */
  variant?: AccordionVariant
}

/**
 * Stack of expandable sections. One item is open at a time unless `allowsMultipleExpanded` is set.
 * Give each `AccordionItem` an `id` to control it through `expandedKeys`.
 */
export function Accordion({ variant = 'separated', className, ...props }: AccordionProps) {
  return (
    <AccordionVariantContext value={variant}>
      <DisclosureGroup
        {...props}
        className={composeRenderProps(className, (value) =>
          cn('flex flex-col', variant === 'separated' ? 'gap-3' : 'divide-y divide-line', value),
        )}
      />
    </AccordionVariantContext>
  )
}

/** One section: an `AccordionTrigger` followed by an `AccordionPanel`. */
export function AccordionItem({ className, ...props }: DisclosureProps) {
  const variant = use(AccordionVariantContext)

  return (
    <Disclosure
      {...props}
      className={composeRenderProps(className, (value) =>
        cn(
          'group/accordion-item min-w-0',
          variant === 'separated' ? 'rounded-xl border border-line bg-card' : '',
          value,
        ),
      )}
    />
  )
}

export interface AccordionTriggerProps extends Omit<AriaButtonProps, 'children' | 'slot'> {
  children: ReactNode
  /** Heading level of the title in the page outline. */
  level?: 2 | 3 | 4 | 5 | 6
}

/** Section title that toggles its panel. Long titles wrap. */
export function AccordionTrigger({
  children,
  level = 3,
  className,
  ...props
}: AccordionTriggerProps) {
  const variant = use(AccordionVariantContext)

  return (
    <Heading level={level} className="flex">
      <AriaButton
        {...props}
        slot="trigger"
        className={composeRenderProps(className, (value) =>
          cn(
            'flex min-w-0 flex-1 items-center justify-between gap-4 py-4 text-left text-sm leading-5 font-medium text-fg outline-none',
            'transition-[color,box-shadow] duration-150',
            'data-focus-visible:ring-4 data-focus-visible:ring-brand/20',
            'data-disabled:text-fg-disabled',
            variant === 'separated' ? 'rounded-xl px-5' : 'rounded-lg px-1',
            value,
          ),
        )}
      >
        <span className="min-w-0 flex-1">{children}</span>
        <ChevronDown
          aria-hidden="true"
          strokeWidth={1.5}
          className="size-5 shrink-0 text-icon-subtle transition-transform duration-200 group-data-disabled/accordion-item:text-fg-disabled group-data-expanded/accordion-item:rotate-180"
        />
      </AriaButton>
    </Heading>
  )
}

export interface AccordionPanelProps extends Omit<DisclosurePanelProps, 'className'> {
  /** Classes for the padded content wrapper. */
  className?: string
}

/** Section content. Height animates over 300ms using React Aria's `--disclosure-panel-height`. */
export function AccordionPanel({ children, className, ...props }: AccordionPanelProps) {
  const variant = use(AccordionVariantContext)

  return (
    <DisclosurePanel
      {...props}
      className="h-(--disclosure-panel-height) overflow-clip transition-[height] duration-300 ease-out"
    >
      <div
        className={cn(
          'pb-4 text-sm leading-5 text-fg-muted',
          variant === 'separated' ? 'px-5' : 'px-1',
          className,
        )}
      >
        {children}
      </div>
    </DisclosurePanel>
  )
}
