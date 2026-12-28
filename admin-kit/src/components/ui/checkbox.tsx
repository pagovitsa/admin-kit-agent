'use client'

import { cva, type VariantProps } from 'class-variance-authority'
import { Check, Minus } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  CheckboxButton,
  CheckboxField,
  CheckboxGroup as AriaCheckboxGroup,
  composeRenderProps,
  type CheckboxFieldProps,
  type CheckboxGroupProps as AriaCheckboxGroupProps,
  type ValidationResult,
} from 'react-aria-components'

import { Description, FieldError, Label, fieldStyles } from '@/components/ui/field'
import { cn } from '@/lib/cn'

/** Row that holds the box and its label: one hit target, shared by Checkbox and Radio. */
export const choiceRowStyles = [
  'group/choice relative flex min-w-0 cursor-pointer items-start gap-2.5 text-sm leading-5 font-medium text-fg select-none',
  'data-disabled:cursor-not-allowed data-disabled:text-fg-disabled',
].join(' ')

/** Box shared by Checkbox and Radio: brand fill when selected, halo on keyboard focus. */
export const choiceBoxVariants = cva(
  [
    'flex shrink-0 items-center justify-center border border-line-strong bg-field text-on-brand',
    'transition-[background-color,border-color,box-shadow] duration-150',
    'group-data-selected/choice:border-brand group-data-selected/choice:bg-brand',
    'group-data-indeterminate/choice:border-brand group-data-indeterminate/choice:bg-brand',
    'group-data-focus-visible/choice:border-brand group-data-focus-visible/choice:ring-4 group-data-focus-visible/choice:ring-brand/20',
    'group-data-invalid/choice:border-danger group-data-invalid/choice:group-data-focus-visible/choice:ring-danger/20',
    'group-data-disabled/choice:border-line! group-data-disabled/choice:bg-disabled! group-data-disabled/choice:text-fg-disabled',
  ],
  {
    variants: {
      size: {
        sm: 'mt-0.5 size-4 [&_svg]:size-3',
        md: 'size-5 [&_svg]:size-3.5',
      },
      shape: { square: '', round: 'rounded-full' },
    },
    compoundVariants: [
      { shape: 'square', size: 'sm', className: 'rounded-sm' },
      { shape: 'square', size: 'md', className: 'rounded-md' },
    ],
    defaultVariants: { size: 'md', shape: 'square' },
  },
)

const markStyles =
  'opacity-0 transition-opacity duration-150 group-data-selected/choice:opacity-100 group-data-indeterminate/choice:opacity-100'

export interface CheckboxProps
  extends
    Omit<CheckboxFieldProps, 'children'>,
    Pick<VariantProps<typeof choiceBoxVariants>, 'size'> {
  /** The label. Without it, pass `aria-label` (for example in a table's select column). */
  children?: ReactNode
  description?: ReactNode
  errorMessage?: string | ((validation: ValidationResult) => string)
}

/**
 * Checkbox with its label as one hit target. `isIndeterminate` shows a dash and is presentation
 * only: it stays until the prop changes, whatever the user presses.
 */
export function Checkbox({
  size = 'md',
  description,
  errorMessage,
  className,
  children,
  ...props
}: CheckboxProps) {
  const indent = size === 'sm' ? 'ms-6.5' : 'ms-7.5'

  return (
    <CheckboxField
      {...props}
      className={composeRenderProps(className, (value) =>
        cn('group flex min-w-0 flex-col gap-1', value),
      )}
    >
      <CheckboxButton className={choiceRowStyles}>
        {({ isIndeterminate }) => (
          <>
            <span aria-hidden="true" className={choiceBoxVariants({ size })}>
              {isIndeterminate ? (
                <Minus strokeWidth={2.5} className={markStyles} />
              ) : (
                <Check strokeWidth={2.5} className={markStyles} />
              )}
            </span>
            {children}
          </>
        )}
      </CheckboxButton>
      {description ? <Description className={indent}>{description}</Description> : null}
      <FieldError className={indent}>{errorMessage}</FieldError>
    </CheckboxField>
  )
}

export interface CheckboxGroupProps extends Omit<AriaCheckboxGroupProps, 'children'> {
  label?: ReactNode
  description?: ReactNode
  errorMessage?: string | ((validation: ValidationResult) => string)
  /** The `Checkbox` items; each needs a `value`. */
  children?: ReactNode
}

/** Set of related checkboxes under one label. `value` is the array of selected item values. */
export function CheckboxGroup({
  label,
  description,
  errorMessage,
  className,
  children,
  ...props
}: CheckboxGroupProps) {
  return (
    <AriaCheckboxGroup
      {...props}
      className={composeRenderProps(className, (value) => cn(fieldStyles, 'gap-2.5', value))}
    >
      {label ? <Label>{label}</Label> : null}
      <div className="flex flex-col gap-3">{children}</div>
      {description ? <Description>{description}</Description> : null}
      <FieldError>{errorMessage}</FieldError>
    </AriaCheckboxGroup>
  )
}
