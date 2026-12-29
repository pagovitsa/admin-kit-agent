import { uiText } from '@/config/messages'
import { CircleAlert, RotateCw } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

type StateHeading = 'h2' | 'h3' | 'h4' | 'p'

const layout = 'mx-auto flex w-full max-w-sm flex-col items-center px-4 py-10 text-center'
const titleStyles = 'text-sm leading-5 font-semibold text-balance text-fg'
const descriptionStyles = 'mt-1 text-sm leading-5 text-pretty wrap-anywhere text-fg-subtle'

export interface EmptyStateProps extends Omit<ComponentProps<'div'>, 'title'> {
  /** A lucide icon; shown in a chip and hidden from assistive technology. */
  icon?: ReactNode
  title: ReactNode
  /** Say why it is empty and what to do next. */
  description?: ReactNode
  /** The next step: usually one Button or ButtonLink. */
  action?: ReactNode
  titleAs?: StateHeading
}

/** Placeholder for a list, table or widget with nothing to show. Always offer a next step. */
export function EmptyState({
  icon,
  title,
  description,
  action,
  titleAs: Title = 'h3',
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div data-slot="empty-state" {...props} className={cn(layout, className)}>
      {icon ? (
        <span
          aria-hidden="true"
          className="mb-4 flex size-10 items-center justify-center rounded-lg bg-muted text-icon-muted [&_svg]:size-5"
        >
          {icon}
        </span>
      ) : null}
      <Title className={titleStyles}>{title}</Title>
      {description ? <p className={descriptionStyles}>{description}</p> : null}
      {action ? (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">{action}</div>
      ) : null}
    </div>
  )
}

export interface ErrorStateProps extends Omit<ComponentProps<'div'>, 'title' | 'children'> {
  title?: ReactNode
  /** What failed, in plain words. */
  message?: ReactNode
  /** Shows a Retry button. Without it, give the user another way out in `message`. */
  onRetry?: () => void
  /** Pass true while the retry request runs: the button shows progress and blocks repeat presses. */
  isRetrying?: boolean
  retryLabel?: string
  titleAs?: StateHeading
}

/** Failure placeholder for a widget, announced as an alert. Rendered from client components when `onRetry` is used. */
export function ErrorState({
  title = uiText('Something went wrong'),
  message = uiText('The data could not be loaded. Check your connection and try again.'),
  onRetry,
  isRetrying = false,
  retryLabel = uiText('Retry'),
  titleAs: Title = 'h3',
  className,
  ...props
}: ErrorStateProps) {
  return (
    <div role="alert" data-slot="error-state" {...props} className={cn(layout, className)}>
      <span
        aria-hidden="true"
        className="mb-4 flex size-10 items-center justify-center rounded-lg bg-tone-danger-bg text-tone-danger-fg"
      >
        <CircleAlert className="size-5" strokeWidth={1.5} />
      </span>
      <Title className={titleStyles}>{title}</Title>
      {message ? <p className={descriptionStyles}>{message}</p> : null}
      {onRetry ? (
        <Button
          variant="secondary"
          size="sm"
          className="mt-5"
          onPress={onRetry}
          isPending={isRetrying}
        >
          {isRetrying ? null : <RotateCw aria-hidden="true" strokeWidth={1.5} />}
          {retryLabel}
        </Button>
      ) : null}
    </div>
  )
}
