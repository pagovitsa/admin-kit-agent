'use client'

import { cva, type VariantProps } from 'class-variance-authority'
import { X } from 'lucide-react'
import { useId, useState, type ComponentProps, type ReactNode } from 'react'
import {
  Dialog as AriaDialog,
  DialogTrigger as AriaDialogTrigger,
  Heading,
  Modal,
  ModalOverlay,
  composeRenderProps,
  type DialogProps as AriaDialogProps,
  type DialogTriggerProps,
  type HeadingProps,
  type ModalOverlayProps,
} from 'react-aria-components'

import {
  Button,
  IconButton,
  type ButtonVariants,
  type IconButtonProps,
} from '@/components/ui/button'
import { cn } from '@/lib/cn'

/** Backdrop shared by every modal surface (Dialog, AlertDialog, Sheet, CommandPalette). */
export const modalOverlayStyles = [
  'fixed top-0 left-0 isolate z-50 h-(--visual-viewport-height) w-full',
  'bg-backdrop backdrop-blur-xs duration-200',
  'data-entering:animate-in data-entering:fade-in-0',
  'data-exiting:animate-out data-exiting:fade-out-0',
].join(' ')

const dialogVariants = cva(
  [
    'flex max-h-[calc(var(--visual-viewport-height)_-_2rem)] w-full flex-col overflow-hidden',
    'rounded-xl border border-line-subtle bg-overlay text-fg shadow-lg duration-200',
    'max-sm:max-w-[calc(100%-2rem)]',
    'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-95',
    'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-95',
  ],
  {
    variants: {
      size: {
        sm: 'sm:max-w-sm',
        md: 'sm:max-w-lg',
        lg: 'sm:max-w-2xl',
      },
    },
    defaultVariants: { size: 'md' },
  },
)

/** Connects a pressable trigger (first child) with a Dialog, AlertDialog, Sheet or Popover (second child). */
export function DialogTrigger(props: DialogTriggerProps) {
  return <AriaDialogTrigger {...props} />
}

export interface DialogProps
  extends
    Omit<ModalOverlayProps, 'children' | 'className' | 'style'>,
    VariantProps<typeof dialogVariants>,
    Pick<
      AriaDialogProps,
      'role' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'children'
    > {
  /** Classes for the dialog surface. */
  className?: string
}

/**
 * Centred modal dialog. Focus is trapped inside and returns to the trigger on close;
 * Escape and (by default) a press on the backdrop close it.
 * Name it with a `DialogTitle`, or pass `aria-label` when there is no visible title.
 */
export function Dialog({
  size,
  className,
  children,
  role,
  isDismissable = true,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  'aria-describedby': ariaDescribedby,
  ...props
}: DialogProps) {
  return (
    <ModalOverlay
      {...props}
      isDismissable={isDismissable}
      className={cn(modalOverlayStyles, 'flex items-center justify-center')}
    >
      <Modal className={cn(dialogVariants({ size }), className)}>
        <AriaDialog
          role={role}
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

/** Top band: title and description on the left, `DialogClose` on the right. */
export function DialogHeader({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-header"
      {...props}
      className={cn(
        'flex shrink-0 items-start justify-between gap-4 border-b border-line px-6 py-4',
        className,
      )}
    />
  )
}

/** Visible title; it becomes the dialog's accessible name. */
export function DialogTitle({ className, level = 2, ...props }: HeadingProps) {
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

/** Supporting text under the title. Pass its `id` to the dialog's `aria-describedby` to have it announced on open. */
export function DialogDescription({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      data-slot="dialog-description"
      {...props}
      className={cn('mt-1 text-sm leading-5 text-fg-subtle', className)}
    />
  )
}

/** Scrollable content area; header and footer stay in place. */
export function DialogBody({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-body"
      {...props}
      className={cn(
        'min-h-0 flex-1 scrollbar-thin overflow-y-auto overscroll-contain px-6 py-5 text-sm leading-5 text-fg-muted',
        className,
      )}
    />
  )
}

/** Bottom band for actions; they stack on small screens with the primary action first. */
export function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-footer"
      {...props}
      className={cn(
        'flex shrink-0 flex-col-reverse gap-3 border-t border-line px-6 py-4 sm:flex-row sm:items-center sm:justify-end',
        className,
      )}
    />
  )
}

export interface DialogCloseProps extends Omit<
  IconButtonProps,
  'aria-label' | 'children' | 'slot'
> {
  /** Defaults to "Close dialog"; be more specific when several overlays can be open. */
  'aria-label'?: string
  children?: ReactNode
}

/** Icon button that closes the surrounding dialog or sheet. Place it last in the header. */
export function DialogClose({
  'aria-label': ariaLabel = 'Close dialog',
  size = 'sm',
  className,
  children,
  ...props
}: DialogCloseProps) {
  return (
    <IconButton
      {...props}
      slot="close"
      size={size}
      aria-label={ariaLabel}
      className={composeRenderProps(className, (value) =>
        cn('-mr-2 text-icon-subtle data-hovered:text-icon', value),
      )}
    >
      {children ?? <X strokeWidth={1.5} />}
    </IconButton>
  )
}

interface AlertDialogActionsProps {
  close: () => void
  actionLabel: string
  cancelLabel: string
  actionVariant: NonNullable<ButtonVariants['variant']>
  onAction: () => void | Promise<void>
}

function AlertDialogActions({
  close,
  actionLabel,
  cancelLabel,
  actionVariant,
  onAction,
}: AlertDialogActionsProps) {
  const [isPending, setIsPending] = useState(false)

  async function handleAction() {
    setIsPending(true)
    try {
      await onAction()
      close()
    } finally {
      setIsPending(false)
    }
  }

  return (
    <DialogFooter className="border-t-0 pt-0">
      <Button variant="secondary" slot="close" autoFocus isDisabled={isPending}>
        {cancelLabel}
      </Button>
      <Button variant={actionVariant} isPending={isPending} onPress={handleAction}>
        {actionLabel}
      </Button>
    </DialogFooter>
  )
}

export interface AlertDialogProps extends Omit<
  ModalOverlayProps,
  'children' | 'className' | 'style' | 'isDismissable'
> {
  /** Question being confirmed, e.g. "Delete 3 invoices?". */
  title: string
  /** What will happen and whether it can be undone. */
  children: ReactNode
  /** Specific verb for the confirm button, e.g. "Delete invoices". */
  actionLabel: string
  cancelLabel?: string
  /** `danger` for destructive actions (default), `neutral` for other confirmations. */
  tone?: 'danger' | 'neutral'
  /** Runs on confirm. Return a promise to keep the dialog open with a spinner until it settles; if it rejects the dialog stays open. */
  onAction: () => void | Promise<void>
  className?: string
}

/**
 * Blocking confirmation (`role="alertdialog"`). Focus starts on Cancel, the backdrop does not dismiss it,
 * Escape cancels. Use inside a `DialogTrigger` or control it with `isOpen` / `onOpenChange`.
 */
export function AlertDialog({
  title,
  children,
  actionLabel,
  cancelLabel = 'Cancel',
  tone = 'danger',
  onAction,
  className,
  ...props
}: AlertDialogProps) {
  const descriptionId = useId()

  return (
    <Dialog
      {...props}
      size="sm"
      role="alertdialog"
      isDismissable={false}
      aria-describedby={descriptionId}
      className={className}
    >
      {({ close }) => (
        <>
          <div className="px-6 pt-5 pb-5">
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription id={descriptionId} className="mt-2">
              {children}
            </DialogDescription>
          </div>
          <AlertDialogActions
            close={close}
            actionLabel={actionLabel}
            cancelLabel={cancelLabel}
            actionVariant={tone === 'danger' ? 'danger' : 'primary'}
            onAction={onAction}
          />
        </>
      )}
    </Dialog>
  )
}
