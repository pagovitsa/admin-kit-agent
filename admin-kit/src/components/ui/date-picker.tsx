'use client'

import { Calendar as CalendarIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  Button as AriaButton,
  DatePicker as AriaDatePicker,
  composeRenderProps,
  type DatePickerProps as AriaDatePickerProps,
  type DateValue,
  type ValidationResult,
} from 'react-aria-components'

import { buttonVariants } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { DateInput } from '@/components/ui/date-field'
import { Description, FieldError, FieldGroup, Label, fieldStyles } from '@/components/ui/field'
import { Popover } from '@/components/ui/popover'
import { cn } from '@/lib/cn'
import { DisplayLocale } from '@/lib/display-locale'

export interface DatePickerProps<T extends DateValue> extends Omit<
  AriaDatePickerProps<T>,
  'children'
> {
  onIncompleteChange?: (incomplete: boolean) => void
  label?: ReactNode
  description?: ReactNode
  errorMessage?: string | ((validation: ValidationResult) => string)
}

/**
 * Date field with a calendar popover. The date can be typed segment by segment or picked from
 * the grid; values are `@internationalized/date` objects. Give it a `label` or an `aria-label`.
 */
export function DatePicker<T extends DateValue>({
  label,
  description,
  errorMessage,
  onIncompleteChange,
  className,
  ...props
}: DatePickerProps<T>) {
  return (
    <DisplayLocale>
      <AriaDatePicker
        {...props}
        className={composeRenderProps(className, (value) => cn(fieldStyles, value))}
      >
        {label ? <Label>{label}</Label> : null}
        <FieldGroup>
          <DateInput appearance="bare" onIncompleteChange={onIncompleteChange} />
          <AriaButton
            className={cn(
              buttonVariants({ variant: 'ghost', size: 'sm', square: true }),
              'me-1 text-icon-subtle focus-visible:ring-2 data-focus-visible:ring-2 data-hovered:text-icon',
            )}
          >
            <CalendarIcon aria-hidden="true" strokeWidth={1.5} />
          </AriaButton>
        </FieldGroup>
        {description ? <Description>{description}</Description> : null}
        <FieldError>{errorMessage}</FieldError>
        <Popover offset={6} placement="bottom start" className="rounded-lg border-line p-3">
          <Calendar />
        </Popover>
      </AriaDatePicker>
    </DisplayLocale>
  )
}
