'use client'

import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'
import {
  SwitchButton,
  SwitchField,
  composeRenderProps,
  type SwitchFieldProps,
  type ValidationResult,
} from 'react-aria-components'

import { Description, FieldError } from '@/components/ui/field'
import { cn } from '@/lib/cn'

const switchRowVariants = cva(
  [
    'group/switch relative flex min-w-0 cursor-pointer items-center gap-3 text-sm leading-5 font-medium text-fg select-none',
    'data-disabled:cursor-not-allowed data-disabled:text-fg-disabled',
  ],
  {
    variants: {
      /** Side of the track the label (children) sits on. `start` also pushes the track to the far edge. */
      labelPosition: {
        end: '',
        start: 'flex-row-reverse justify-between',
      },
    },
    defaultVariants: { labelPosition: 'end' },
  },
)

const trackVariants = cva(
  [
    'inline-flex shrink-0 items-center rounded-full bg-switch-off p-0.5',
    'transition-[background-color,box-shadow] duration-150',
    'group-data-selected/switch:bg-brand',
    'group-data-focus-visible/switch:ring-4 group-data-focus-visible/switch:ring-brand/20',
    'group-data-invalid/switch:group-data-focus-visible/switch:ring-danger/20',
    'group-data-disabled/switch:opacity-50',
  ],
  {
    variants: { size: { sm: 'h-5 w-9', md: 'h-6 w-11' } },
    defaultVariants: { size: 'md' },
  },
)

const thumbVariants = cva(
  'block rounded-full bg-on-brand shadow-xs transition-transform duration-150',
  {
    variants: {
      size: {
        sm: 'size-4 group-data-selected/switch:translate-x-4 rtl:group-data-selected/switch:-translate-x-4',
        md: 'size-5 group-data-selected/switch:translate-x-5 rtl:group-data-selected/switch:-translate-x-5',
      },
    },
    defaultVariants: { size: 'md' },
  },
)

export interface SwitchProps
  extends
    Omit<SwitchFieldProps, 'children'>,
    VariantProps<typeof switchRowVariants>,
    VariantProps<typeof trackVariants> {
  /** The label. Without it, pass `aria-label`. */
  children?: ReactNode
  description?: ReactNode
  errorMessage?: string | ((validation: ValidationResult) => string)
}

/**
 * On/off setting that takes effect immediately (use Checkbox for values saved with a form).
 * The label goes after the track by default; `labelPosition="start"` puts it before, for settings rows.
 */
export function Switch({
  size = 'md',
  labelPosition = 'end',
  description,
  errorMessage,
  className,
  children,
  ...props
}: SwitchProps) {
  return (
    <SwitchField
      {...props}
      className={composeRenderProps(className, (value) => cn('flex min-w-0 flex-col gap-1', value))}
    >
      <SwitchButton className={switchRowVariants({ labelPosition })}>
        <span aria-hidden="true" className={trackVariants({ size })}>
          <span className={thumbVariants({ size })} />
        </span>
        {children}
      </SwitchButton>
      {description ? <Description>{description}</Description> : null}
      <FieldError>{errorMessage}</FieldError>
    </SwitchField>
  )
}
