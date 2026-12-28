'use client'

import { cva } from 'class-variance-authority'
import { CircleAlert, CircleCheck, Info, TriangleAlert, X, type LucideIcon } from 'lucide-react'
import { useState, type ComponentProps } from 'react'

import { IconButton } from '@/components/ui/button'
import { cn } from '@/lib/cn'

export type AlertTone = 'info' | 'success' | 'warning' | 'danger'

const alertVariants = cva('relative flex gap-3 rounded-xl border p-4 text-fg', {
  variants: {
    tone: {
      info: 'border-info/25 bg-tone-info-bg [&>[data-slot=alert-icon]]:text-tone-info-fg',
      success:
        'border-success/25 bg-tone-success-bg [&>[data-slot=alert-icon]]:text-tone-success-fg',
      warning:
        'border-warning/25 bg-tone-warning-bg [&>[data-slot=alert-icon]]:text-tone-warning-fg',
      danger: 'border-danger/25 bg-tone-danger-bg [&>[data-slot=alert-icon]]:text-tone-danger-fg',
    },
  },
  defaultVariants: { tone: 'info' },
})

const toneIcons: Record<AlertTone, LucideIcon> = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleAlert,
}

export interface AlertProps extends ComponentProps<'div'> {
  tone?: AlertTone
}

/**
 * Inline message about the page or a section. Compose with AlertTitle, AlertDescription
 * and AlertActions. Danger is announced immediately (`role="alert"`); other tones politely.
 */
export function Alert({ tone = 'info', className, children, ...props }: AlertProps) {
  const Icon = toneIcons[tone]
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      data-slot="alert"
      data-tone={tone}
      {...props}
      className={cn(alertVariants({ tone }), className)}
    >
      <span data-slot="alert-icon" aria-hidden="true" className="flex h-5 shrink-0 items-center">
        <Icon className="size-5" strokeWidth={1.5} />
      </span>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

export function AlertTitle({
  as: Heading = 'p',
  className,
  ...props
}: ComponentProps<'p'> & { as?: 'p' | 'h2' | 'h3' | 'h4' }) {
  return (
    <Heading
      data-slot="alert-title"
      {...props}
      className={cn('text-sm leading-5 font-semibold text-fg', className)}
    />
  )
}

export function AlertDescription({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-description"
      {...props}
      className={cn('text-sm leading-5 wrap-anywhere text-fg-muted not-first:mt-1', className)}
    />
  )
}

/** Row of buttons or links under the message. */
export function AlertActions({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="alert-actions"
      {...props}
      className={cn('mt-3 flex flex-wrap items-center gap-2', className)}
    />
  )
}

export interface DismissibleAlertProps extends AlertProps {
  /** Called after the user closes the alert. */
  onDismiss?: () => void
  /** Accessible name of the close button. Name the message when several alerts are shown. */
  dismissLabel?: string
}

/** Alert with a close button. It hides itself; use `onDismiss` to remember the choice. */
export function DismissibleAlert({
  onDismiss,
  dismissLabel = 'Dismiss message',
  className,
  children,
  ...props
}: DismissibleAlertProps) {
  const [isDismissed, setIsDismissed] = useState(false)

  if (isDismissed) return null

  return (
    <Alert {...props} className={cn('pe-12', className)}>
      {children}
      <IconButton
        aria-label={dismissLabel}
        size="xs"
        className="absolute end-2.5 top-2.5"
        onPress={() => {
          setIsDismissed(true)
          onDismiss?.()
        }}
      >
        <X strokeWidth={1.5} />
      </IconButton>
    </Alert>
  )
}
