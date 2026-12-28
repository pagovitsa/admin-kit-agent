'use client'

import { cva, type VariantProps } from 'class-variance-authority'
import { use, useLayoutEffect, useEffectEvent, type ReactNode } from 'react'
import {
  DateField as AriaDateField,
  DateInput as AriaDateInput,
  DateSegment,
  DateFieldStateContext,
  TimeField as AriaTimeField,
  composeRenderProps,
  type DateFieldProps as AriaDateFieldProps,
  type DateInputProps as AriaDateInputProps,
  type DateValue,
  type TimeFieldProps as AriaTimeFieldProps,
  type TimeValue,
  type ValidationResult,
} from 'react-aria-components'

import { Description, FieldError, Label, controlStyles, fieldStyles } from '@/components/ui/field'
import { cn } from '@/lib/cn'
import { DisplayLocale } from '@/lib/display-locale'
import { normalizeIntlSpaces } from '@/lib/format'

const dateInputVariants = cva(
  'relative flex min-w-0 cursor-text [scrollbar-width:none] items-center overflow-x-auto px-3.5 text-sm whitespace-nowrap data-disabled:cursor-not-allowed',
  {
    variants: {
      appearance: {
        /** Stands alone: draws the same box as FieldGroup. */
        field: cn(controlStyles, 'h-10 w-full'),
        /** Sits inside a FieldGroup (DatePicker), which draws the box. */
        bare: 'h-full flex-1 text-fg outline-none',
      },
    },
    defaultVariants: { appearance: 'field' },
  },
)

export interface DateInputProps
  extends Omit<AriaDateInputProps, 'children'>, VariantProps<typeof dateInputVariants> {
  onIncompleteChange?: (incomplete: boolean) => void
}

// DatePicker retains its last complete value while an individual segment is empty.
// Observe the field state inside DateInput, where React Aria provides the segments.
function DateCompleteness({ report }: { report: (incomplete: boolean) => void }) {
  const state = use(DateFieldStateContext)
  const incomplete = state?.segments.some((segment) => segment.isPlaceholder) ?? false
  const notify = useEffectEvent(report)
  useLayoutEffect(() => {
    notify(incomplete)
  }, [incomplete])
  return null
}

/**
 * Row of editable date or time segments. Arrow keys change a segment; typing replaces it.
 * Each editable segment is a 24px target. The separators between them are written with plain
 * spaces whatever the engine's Intl data says, so the server and the browser render the same text.
 */
export function DateInput({ appearance, className, onIncompleteChange, ...props }: DateInputProps) {
  return (
    <AriaDateInput
      {...props}
      className={composeRenderProps(className, (value) =>
        cn(dateInputVariants({ appearance }), value),
      )}
    >
      {(segment) => (
        <DateSegment
          segment={segment}
          className={cn(
            'caret-transparent outline-none',
            segment.type === 'literal'
              ? 'whitespace-pre text-fg-subtle'
              : [
                  'inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-sm px-0.5 text-center tabular-nums',
                  'data-placeholder:text-fg-subtle',
                  'data-focused:bg-brand data-focused:text-on-brand',
                  'data-disabled:text-fg-disabled',
                ],
          )}
        >
          {segment.type === 'day' && onIncompleteChange ? (
            <DateCompleteness report={onIncompleteChange} />
          ) : null}
          {segment.type === 'literal' ? normalizeIntlSpaces(segment.text) : segment.text}
        </DateSegment>
      )}
    </AriaDateInput>
  )
}

export interface DateFieldProps<T extends DateValue> extends AriaDateFieldProps<T> {
  label?: ReactNode
  description?: ReactNode
  errorMessage?: string | ((validation: ValidationResult) => string)
}

/**
 * Keyboard date entry in the user's locale format. Values are `@internationalized/date` objects;
 * `granularity` adds time segments. Use DatePicker when a calendar helps.
 */
export function DateField<T extends DateValue>({
  label,
  description,
  errorMessage,
  className,
  children,
  ...props
}: DateFieldProps<T>) {
  return (
    <DisplayLocale>
      <AriaDateField
        {...props}
        className={composeRenderProps(className, (value) => cn(fieldStyles, value))}
      >
        {children ?? (
          <>
            {label ? <Label>{label}</Label> : null}
            <DateInput />
            {description ? <Description>{description}</Description> : null}
            <FieldError>{errorMessage}</FieldError>
          </>
        )}
      </AriaDateField>
    </DisplayLocale>
  )
}

export interface TimeFieldProps<T extends TimeValue> extends AriaTimeFieldProps<T> {
  label?: ReactNode
  description?: ReactNode
  errorMessage?: string | ((validation: ValidationResult) => string)
}

/** Keyboard time entry. `hourCycle` and `granularity` control the segments shown. */
export function TimeField<T extends TimeValue>({
  label,
  description,
  errorMessage,
  className,
  children,
  ...props
}: TimeFieldProps<T>) {
  return (
    <DisplayLocale>
      <AriaTimeField
        {...props}
        className={composeRenderProps(className, (value) => cn(fieldStyles, value))}
      >
        {children ?? (
          <>
            {label ? <Label>{label}</Label> : null}
            <DateInput />
            {description ? <Description>{description}</Description> : null}
            <FieldError>{errorMessage}</FieldError>
          </>
        )}
      </AriaTimeField>
    </DisplayLocale>
  )
}
