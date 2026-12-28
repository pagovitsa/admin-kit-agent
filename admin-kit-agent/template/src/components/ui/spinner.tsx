import { cva, type VariantProps } from 'class-variance-authority'
import { LoaderCircle } from 'lucide-react'
import type { ComponentProps } from 'react'

import { cn } from '@/lib/cn'

const spinnerVariants = cva(
  'inline-flex shrink-0 animate-spin text-icon-subtle [&_svg]:size-full',
  {
    variants: {
      size: {
        sm: 'size-4',
        md: 'size-5',
        lg: 'size-6',
        xl: 'size-8',
      },
    },
    defaultVariants: { size: 'md' },
  },
)

export interface SpinnerProps
  extends Omit<ComponentProps<'span'>, 'children'>, VariantProps<typeof spinnerVariants> {
  /** Announced to screen readers. Say what is loading when you can: "Loading orders…". */
  label?: string
}

/** Indeterminate loading indicator with a screen-reader label. Colour follows `className` (`text-*`). */
export function Spinner({ size, label = 'Loading…', className, ...props }: SpinnerProps) {
  return (
    <span role="status" data-slot="spinner" {...props} className="inline-flex">
      <span aria-hidden="true" className={cn(spinnerVariants({ size }), className)}>
        <LoaderCircle strokeWidth={1.5} />
      </span>
      <span className="sr-only">{label}</span>
    </span>
  )
}

export interface PageSpinnerProps extends Omit<ComponentProps<'div'>, 'children'> {
  label?: string
}

/** Spinner centred in the available area, for route-level and panel-level loading. */
export function PageSpinner({ label, className, ...props }: PageSpinnerProps) {
  return (
    <div
      data-slot="page-spinner"
      {...props}
      className={cn('flex min-h-64 w-full flex-1 items-center justify-center p-6', className)}
    >
      <Spinner size="xl" label={label} />
    </div>
  )
}
