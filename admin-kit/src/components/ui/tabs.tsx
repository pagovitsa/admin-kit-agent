'use client'

import { cva } from 'class-variance-authority'
import { createContext, use } from 'react'
import {
  Tab as AriaTab,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
  composeRenderProps,
  type TabListProps,
  type TabPanelProps,
  type TabProps,
  type TabsProps as AriaTabsProps,
} from 'react-aria-components'

import { settleStreamedChildren } from '@/components/ui/collection-children'
import { cn } from '@/lib/cn'

export type TabsVariant = 'underline' | 'segmented'

const TabsVariantContext = createContext<TabsVariant>('underline')

const tabsVariants = cva('flex min-w-0', {
  variants: {
    orientation: {
      horizontal: 'flex-col gap-5',
      vertical: 'flex-row gap-6',
    },
  },
})

const tabListVariants = cva('group/tablist flex', {
  variants: {
    variant: {
      underline: '',
      segmented: 'gap-1 rounded-lg bg-muted p-1',
    },
    orientation: {
      horizontal: 'relative max-w-full [scrollbar-width:none] flex-row overflow-x-auto',
      vertical: 'shrink-0 flex-col',
    },
  },
  compoundVariants: [
    {
      variant: 'underline',
      orientation: 'horizontal',
      className: 'gap-5 shadow-[inset_0_-1px_0_var(--color-line)]',
    },
    {
      variant: 'underline',
      orientation: 'vertical',
      className: 'gap-1 shadow-[inset_1px_0_0_var(--color-line)]',
    },
    { variant: 'segmented', orientation: 'horizontal', className: 'w-fit items-center' },
    { variant: 'segmented', orientation: 'vertical', className: 'items-stretch' },
  ],
})

const tabVariants = cva(
  [
    'relative flex shrink-0 cursor-default items-center gap-2 text-sm leading-5 font-medium whitespace-nowrap text-fg-subtle outline-none select-none',
    'transition-[color,background-color,box-shadow] duration-150',
    'data-hovered:text-fg-muted data-selected:text-fg',
    'data-focus-visible:ring-2 data-focus-visible:ring-brand data-focus-visible:ring-inset',
    'data-disabled:text-fg-disabled',
    '[&_svg]:size-4 [&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        underline: [
          'rounded-md after:absolute after:bg-fg after:opacity-0 after:transition-opacity after:duration-150 data-selected:after:opacity-100',
          'data-disabled:after:bg-fg-disabled',
          'group-data-[orientation=horizontal]/tablist:min-h-10 group-data-[orientation=horizontal]/tablist:px-1 group-data-[orientation=horizontal]/tablist:pt-1.5 group-data-[orientation=horizontal]/tablist:pb-2.5',
          'group-data-[orientation=horizontal]/tablist:after:inset-x-0 group-data-[orientation=horizontal]/tablist:after:bottom-0 group-data-[orientation=horizontal]/tablist:after:h-0.5',
          'group-data-[orientation=vertical]/tablist:min-h-9 group-data-[orientation=vertical]/tablist:py-2 group-data-[orientation=vertical]/tablist:pr-3 group-data-[orientation=vertical]/tablist:pl-4',
          'group-data-[orientation=vertical]/tablist:after:inset-y-0 group-data-[orientation=vertical]/tablist:after:left-0 group-data-[orientation=vertical]/tablist:after:w-0.5',
        ],
        segmented:
          'min-h-8 justify-center rounded-md px-3 py-1.5 group-data-[orientation=vertical]/tablist:justify-start data-selected:bg-card data-selected:shadow-xs',
      },
    },
  },
)

export interface TabsProps extends AriaTabsProps {
  /** `underline` for page-level sections (default), `segmented` for switching views inside a card. */
  variant?: TabsVariant
}

/**
 * Tabbed sections. Arrow keys move between tabs, Tab moves into the panel.
 * Set `orientation="vertical"` for a side list (settings pages).
 */
export function Tabs({ variant = 'underline', className, children, ...props }: TabsProps) {
  // Panels are not part of the tab collection, so their content is left to stream.
  settleStreamedChildren(children, STREAMED_CONTENT)

  return (
    <TabsVariantContext value={variant}>
      <AriaTabs
        {...props}
        className={composeRenderProps(className, (value, { orientation }) =>
          cn(tabsVariants({ orientation }), value),
        )}
      >
        {children}
      </AriaTabs>
    </TabsVariantContext>
  )
}

const STREAMED_CONTENT = [TabPanel]

/** The row (or column) of tabs. Needs an `aria-label` that names the set, e.g. "Account settings". */
export function TabList<T extends object>({ className, ...props }: TabListProps<T>) {
  const variant = use(TabsVariantContext)

  return (
    <AriaTabList
      {...props}
      className={composeRenderProps(className, (value, { orientation }) =>
        cn(tabListVariants({ variant, orientation }), value),
      )}
    />
  )
}

/** One tab. Its `id` pairs it with the `TabPanel` of the same `id`. */
export function Tab({ className, ...props }: TabProps) {
  const variant = use(TabsVariantContext)

  return (
    <AriaTab
      {...props}
      className={composeRenderProps(className, (value) => cn(tabVariants({ variant }), value))}
    />
  )
}

/** Content for the tab with the same `id`. Focusable when it has no focusable content of its own. */
export function TabPanel({ className, ...props }: TabPanelProps) {
  return (
    <AriaTabPanel
      {...props}
      className={composeRenderProps(className, (value) =>
        cn(
          'min-w-0 flex-1 rounded-lg outline-none data-focus-visible:ring-4 data-focus-visible:ring-brand/20',
          value,
        ),
      )}
    />
  )
}
