'use client'

import {
  FieldError as AriaFieldError,
  Group as AriaGroup,
  Input as AriaInput,
  Label as AriaLabel,
  Text as AriaText,
  composeRenderProps,
  type FieldErrorProps,
  type GroupProps,
  type InputProps,
  type LabelProps,
  type TextProps,
} from 'react-aria-components'

import { cn } from '@/lib/cn'

/**
 * Building blocks shared by every form control (TextField, Select, NumberField, DateField…).
 * A field is: Label → control → Description and/or FieldError, stacked with `fieldStyles`.
 */

/** Vertical stack for a field's parts. Apply to the React Aria field root. */
export const fieldStyles = 'group flex min-w-0 flex-col gap-1.5'

/** Box shared by inputs, selects and field groups: border, fill, focus halo, invalid and disabled states. */
export const controlStyles = [
  'rounded-lg border border-line bg-field text-sm text-fg',
  'transition-[border-color,box-shadow] duration-150 outline-none',
  'placeholder:text-fg-subtle',
  'data-focused:border-brand data-focused:ring-4 data-focused:ring-brand/20',
  'data-focus-within:border-brand data-focus-within:ring-4 data-focus-within:ring-brand/20',
  'data-invalid:border-danger data-invalid:data-focused:ring-danger/20 data-invalid:data-focus-within:ring-danger/20',
  'data-disabled:cursor-not-allowed data-disabled:bg-disabled data-disabled:text-fg-disabled',
].join(' ')

export function Label({ className, ...props }: LabelProps) {
  return (
    <AriaLabel
      {...props}
      className={cn(
        'text-sm leading-5 font-medium text-fg-muted group-data-disabled:text-fg-disabled',
        className,
      )}
    />
  )
}

/** Help text under a control. Linked to the control with aria-describedby by React Aria. */
export function Description({ className, ...props }: TextProps) {
  return (
    <AriaText
      slot="description"
      {...props}
      className={cn('text-xs leading-4 text-fg-subtle', className)}
    />
  )
}

/** Validation message. Renders only when the field is invalid. */
export function FieldError({ className, ...props }: FieldErrorProps) {
  return (
    <AriaFieldError
      {...props}
      className={composeRenderProps(className, (value) =>
        cn('text-xs leading-4 text-danger', value),
      )}
    />
  )
}

/** Plain text input, 40px tall. Use inside TextField (or another field root) so it gets a label. */
export function Input({ className, ...props }: InputProps) {
  return (
    <AriaInput
      {...props}
      className={composeRenderProps(className, (value) =>
        cn(controlStyles, 'h-10 w-full min-w-0 px-3.5', value),
      )}
    />
  )
}

/**
 * Bordered row that holds an input plus adornments (icons, buttons, segments).
 * The focus halo follows whichever child has focus.
 */
export function FieldGroup({ className, ...props }: GroupProps) {
  return (
    <AriaGroup
      {...props}
      className={composeRenderProps(className, (value) =>
        cn(controlStyles, 'flex h-10 w-full min-w-0 items-center overflow-hidden', value),
      )}
    />
  )
}
