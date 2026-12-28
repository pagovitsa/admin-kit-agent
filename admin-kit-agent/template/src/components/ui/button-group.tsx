'use client'

import {
  Group as AriaGroup,
  ToggleButton as AriaToggleButton,
  ToggleButtonGroup as AriaToggleButtonGroup,
  composeRenderProps,
  type GroupProps as AriaGroupProps,
  type ToggleButtonGroupProps as AriaToggleButtonGroupProps,
  type ToggleButtonProps as AriaToggleButtonProps,
} from 'react-aria-components'

import { cn } from '@/lib/cn'

/**
 * Joins related Buttons into one control: shared borders, only the outer corners rounded.
 * Use `variant="secondary"` buttons inside, and give the group an `aria-label`.
 */
export function ButtonGroup({ className, ...props }: AriaGroupProps) {
  return (
    <AriaGroup
      {...props}
      className={composeRenderProps(className, (value) =>
        cn(
          'isolate inline-flex max-w-full items-stretch',
          '*:rounded-none *:not-first:-ms-px *:first:rounded-s-lg *:last:rounded-e-lg',
          '*:focus-visible:z-10 *:data-focus-visible:z-10 *:data-hovered:z-[1]',
          value,
        ),
      )}
    />
  )
}

export type SegmentedControlProps = AriaToggleButtonGroupProps

/**
 * Pick one view or filter out of a few (Day / Week / Month). One option is always selected;
 * pass `selectionMode="multiple"` and `disallowEmptySelection={false}` for independent toggles.
 * Needs an `aria-label` or `aria-labelledby`.
 */
export function SegmentedControl({
  selectionMode = 'single',
  disallowEmptySelection = true,
  className,
  ...props
}: SegmentedControlProps) {
  return (
    <AriaToggleButtonGroup
      {...props}
      selectionMode={selectionMode}
      disallowEmptySelection={disallowEmptySelection}
      className={composeRenderProps(className, (value) =>
        cn(
          'inline-flex max-w-full items-center gap-0.5 rounded-lg bg-muted p-0.5',
          'data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch',
          value,
        ),
      )}
    />
  )
}

export type SegmentedControlItemProps = AriaToggleButtonProps

/** One option of a SegmentedControl. `id` is the key reported in `selectedKeys`. */
export function SegmentedControlItem({ className, ...props }: SegmentedControlItemProps) {
  return (
    <AriaToggleButton
      {...props}
      className={composeRenderProps(className, (value) =>
        cn(
          'inline-flex h-8 min-w-0 items-center justify-center gap-1.5 rounded-md px-3 text-sm leading-5 font-medium whitespace-nowrap text-fg-muted select-none',
          'ring-brand/20 transition-[background-color,color,box-shadow] duration-150 outline-none',
          'data-focus-visible:ring-4 data-hovered:text-fg',
          'data-selected:bg-card data-selected:text-fg data-selected:shadow-xs',
          'data-disabled:pointer-events-none data-disabled:text-fg-disabled',
          '[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
          value,
        ),
      )}
    />
  )
}
