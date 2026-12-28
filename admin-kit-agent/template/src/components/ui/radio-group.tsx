'use client'

import type { VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'
import {
  RadioButton,
  RadioField,
  RadioGroup as AriaRadioGroup,
  composeRenderProps,
  type RadioFieldProps,
  type RadioGroupProps as AriaRadioGroupProps,
  type ValidationResult,
} from 'react-aria-components'

import { choiceBoxVariants, choiceRowStyles } from '@/components/ui/checkbox'
import { Description, FieldError, Label, fieldStyles } from '@/components/ui/field'
import { cn } from '@/lib/cn'

export interface RadioGroupProps extends Omit<AriaRadioGroupProps, 'children'> {
  label?: ReactNode
  description?: ReactNode
  errorMessage?: string | ((validation: ValidationResult) => string)
  /** The `Radio` items. */
  children?: ReactNode
}

/**
 * One choice out of a few visible options. Arrow keys move the selection; Tab enters and leaves
 * the group. `orientation="horizontal"` lays the options in a wrapping row.
 */
export function RadioGroup({
  label,
  description,
  errorMessage,
  className,
  children,
  ...props
}: RadioGroupProps) {
  return (
    <AriaRadioGroup
      {...props}
      className={composeRenderProps(className, (value) => cn(fieldStyles, 'gap-2.5', value))}
    >
      {label ? <Label>{label}</Label> : null}
      <div className="flex flex-col gap-3 group-data-[orientation=horizontal]:flex-row group-data-[orientation=horizontal]:flex-wrap group-data-[orientation=horizontal]:gap-x-6">
        {children}
      </div>
      {description ? <Description>{description}</Description> : null}
      <FieldError>{errorMessage}</FieldError>
    </AriaRadioGroup>
  )
}

export interface RadioProps
  extends Omit<RadioFieldProps, 'children'>, Pick<VariantProps<typeof choiceBoxVariants>, 'size'> {
  /** The label. Without it, pass `aria-label`. */
  children?: ReactNode
  description?: ReactNode
}

/** Option of a RadioGroup, identified by `value`. Label and dot share one hit target. */
export function Radio({ size = 'md', description, className, children, ...props }: RadioProps) {
  return (
    <RadioField
      {...props}
      className={composeRenderProps(className, (value) => cn('flex min-w-0 flex-col gap-1', value))}
    >
      <RadioButton className={choiceRowStyles}>
        <span aria-hidden="true" className={choiceBoxVariants({ size, shape: 'round' })}>
          <span
            className={cn(
              'rounded-full bg-current opacity-0 transition-opacity duration-150 group-data-selected/choice:opacity-100',
              size === 'sm' ? 'size-1.5' : 'size-2',
            )}
          />
        </span>
        {children}
      </RadioButton>
      {description ? (
        <Description className={size === 'sm' ? 'ms-6.5' : 'ms-7.5'}>{description}</Description>
      ) : null}
    </RadioField>
  )
}
