'use client'

import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps } from 'react'
import {
  Dialog as AriaDialog,
  DialogTrigger as AriaDialogTrigger,
  Heading,
  Modal,
  ModalOverlay,
  type DialogProps as AriaDialogProps,
  type DialogTriggerProps,
  type HeadingProps,
  type ModalOverlayProps,
} from 'react-aria-components'

import { DialogClose, modalOverlayStyles, type DialogCloseProps } from '@/components/ui/dialog'
import { cn } from '@/lib/cn'

const sheetVariants = cva(
  [
    'fixed flex flex-col overflow-hidden bg-overlay text-fg shadow-lg duration-200',
    'data-entering:animate-in data-exiting:animate-out',
  ],
  {
    variants: {
      side: {
        right: [
          'top-0 right-0 h-(--visual-viewport-height) w-full max-w-[min(100%_-_3rem,28rem)] border-l border-line-subtle',
          'data-entering:slide-in-from-right data-exiting:slide-out-to-right',
        ],
        left: [
          'top-0 left-0 h-(--visual-viewport-height) w-full max-w-[min(100%_-_3rem,28rem)] border-r border-line-subtle',
          'data-entering:slide-in-from-left data-exiting:slide-out-to-left',
        ],
        bottom: [
          'inset-x-0 bottom-0 max-h-[calc(var(--visual-viewport-height)_-_3rem)] rounded-t-2xl border-t border-line-subtle',
          'data-entering:slide-in-from-bottom data-exiting:slide-out-to-bottom',
        ],
      },
    },
    defaultVariants: { side: 'right' },
  },
)

/** Connects a pressable trigger (first child) with a Sheet (second child). */
export function SheetTrigger(props: DialogTriggerProps) {
  return <AriaDialogTrigger {...props} />
}

export interface SheetProps
  extends
    Omit<ModalOverlayProps, 'children' | 'className' | 'style'>,
    VariantProps<typeof sheetVariants>,
    Pick<AriaDialogProps, 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'children'> {
  /** Classes for the panel, e.g. a different `max-w-*`. */
  className?: string
}

/**
 * Modal panel that slides in from an edge: `right` (default) for detail and edit forms,
 * `left` for mobile navigation, `bottom` for short mobile actions.
 * Same focus rules as Dialog; name it with a `SheetTitle` or `aria-label`.
 */
export function Sheet({
  side,
  className,
  children,
  isDismissable = true,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  ...props
}: SheetProps) {
  return (
    <ModalOverlay {...props} isDismissable={isDismissable} className={modalOverlayStyles}>
      <Modal className={cn(sheetVariants({ side }), className)}>
        <AriaDialog
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          aria-describedby={ariaDescribedby}
          className="flex min-h-0 flex-1 flex-col outline-none"
        >
          {children}
        </AriaDialog>
      </Modal>
    </ModalOverlay>
  )
}

/** Top band: title on the left, `SheetClose` on the right. */
export function SheetHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="sheet-header"
      {...props}
      className={cn(
        'flex shrink-0 items-start justify-between gap-4 border-b border-line px-6 py-4',
        className,
      )}
    />
  )
}

/** Visible title; it becomes the sheet's accessible name. */
export function SheetTitle({ className, level = 2, ...props }: HeadingProps) {
  return (
    <Heading
      slot="title"
      level={level}
      {...props}
      className={cn(
        'min-w-0 text-base leading-6 font-semibold tracking-[-0.2px] text-balance text-fg',
        className,
      )}
    />
  )
}

/** Scrollable content area between header and footer. */
export function SheetBody({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="sheet-body"
      {...props}
      className={cn(
        'min-h-0 flex-1 scrollbar-thin overflow-y-auto overscroll-contain px-6 py-5 text-sm leading-5 text-fg-muted',
        className,
      )}
    />
  )
}

/** Bottom band for actions; clears the home indicator on phones. */
export function SheetFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="sheet-footer"
      {...props}
      className={cn(
        'flex shrink-0 items-center justify-end gap-3 border-t border-line px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]',
        className,
      )}
    />
  )
}

/** Icon button that closes the sheet. Place it last in the header. */
export function SheetClose({
  'aria-label': ariaLabel = 'Close panel',
  ...props
}: DialogCloseProps) {
  return <DialogClose {...props} aria-label={ariaLabel} />
}
