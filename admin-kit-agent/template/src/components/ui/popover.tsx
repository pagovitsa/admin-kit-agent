'use client'

import { cva, type VariantProps } from 'class-variance-authority'
import {
  Dialog as AriaDialog,
  DialogTrigger as AriaDialogTrigger,
  OverlayArrow,
  Popover as AriaPopover,
  composeRenderProps,
  type DialogProps as AriaDialogProps,
  type DialogTriggerProps,
  type OverlayArrowProps,
  type PopoverProps as AriaPopoverProps,
} from 'react-aria-components'

import { cn } from '@/lib/cn'

/** Surface shared by every anchored overlay (Popover, Menu, and later Select and ComboBox lists). */
export const popoverVariants = cva(
  [
    'group/popover bg-overlay text-fg duration-200 outline-none',
    'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-95',
    'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-95',
    'data-[placement=bottom]:origin-top data-[placement=bottom]:data-entering:slide-in-from-top-1 data-[placement=bottom]:data-exiting:slide-out-to-top-1',
    'data-[placement=top]:origin-bottom data-[placement=top]:data-entering:slide-in-from-bottom-1 data-[placement=top]:data-exiting:slide-out-to-bottom-1',
    'data-[placement=left]:origin-right data-[placement=left]:data-entering:slide-in-from-right-1 data-[placement=left]:data-exiting:slide-out-to-right-1',
    'data-[placement=right]:origin-left data-[placement=right]:data-entering:slide-in-from-left-1 data-[placement=right]:data-exiting:slide-out-to-left-1',
  ],
  {
    variants: {
      variant: {
        /** Menus, pickers and small option lists. */
        menu: 'rounded-xl border border-line-overlay shadow-md',
        /** Larger header popovers (notifications, account, filters). */
        panel: 'rounded-2xl border border-line-overlay shadow-overlay',
      },
    },
    defaultVariants: { variant: 'menu' },
  },
)

/** Connects a pressable trigger (first child) with a Popover (second child). */
export function PopoverTrigger(props: DialogTriggerProps) {
  return <AriaDialogTrigger {...props} />
}

export interface PopoverProps extends AriaPopoverProps, VariantProps<typeof popoverVariants> {}

/**
 * Overlay anchored to its trigger. It flips to stay on screen, closes on Escape or an outside press
 * and returns focus to the trigger. Put a `PopoverDialog` inside for free-form content, and a
 * `PopoverArrow` as the first child (with `offset={12}`) when it should point at the trigger.
 */
export function Popover({ variant, className, offset = 8, ...props }: PopoverProps) {
  return (
    <AriaPopover
      offset={offset}
      {...props}
      className={composeRenderProps(className, (value) => cn(popoverVariants({ variant }), value))}
    />
  )
}

/** Labelled, focus-managed container for free-form popover content. Give it an `aria-label` or a `Heading slot="title"`. */
export function PopoverDialog({ className, ...props }: AriaDialogProps) {
  return (
    <AriaDialog
      {...props}
      className={cn(
        'max-h-[inherit] scrollbar-thin overflow-y-auto overscroll-contain outline-none',
        className,
      )}
    />
  )
}

/** Small pointer toward the trigger. Render it as the first child of a Popover. */
export function PopoverArrow({ className, ...props }: Omit<OverlayArrowProps, 'children'>) {
  return (
    <OverlayArrow
      {...props}
      className={composeRenderProps(className, (value) => cn('group/arrow', value))}
    >
      <svg
        aria-hidden="true"
        width={12}
        height={12}
        viewBox="0 0 12 12"
        className="block fill-overlay stroke-line-overlay stroke-1 group-data-[placement=bottom]/arrow:rotate-180 group-data-[placement=left]/arrow:-rotate-90 group-data-[placement=right]/arrow:rotate-90"
      >
        <path d="M0 0 L6 6 L12 0" />
      </svg>
    </OverlayArrow>
  )
}
