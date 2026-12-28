'use client'

import type { ComponentProps } from 'react'
import { Form as AriaForm, type FormProps } from 'react-aria-components'

import { cn } from '@/lib/cn'

/**
 * Form with a 20px rhythm between its children. Fields validate natively on submit and focus the
 * first invalid one; pass server errors as `validationErrors` keyed by field `name`.
 */
export function Form({ className, ...props }: FormProps) {
  return <AriaForm {...props} className={cn('space-y-5', className)} />
}

/** Two-column field grid that collapses to one column below `md`. */
export function FormGrid({ className, ...props }: ComponentProps<'div'>) {
  return <div {...props} className={cn('grid grid-cols-1 gap-5 md:grid-cols-2', className)} />
}

/** Full-width cell inside a FormGrid (text areas, section notes, long fields). */
export function FormRow({ className, ...props }: ComponentProps<'div'>) {
  return <div {...props} className={cn('col-span-full min-w-0', className)} />
}

/** Button row at the end of a form: right-aligned, primary action last. */
export function FormActions({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      {...props}
      className={cn('col-span-full flex flex-wrap items-center justify-end gap-3', className)}
    />
  )
}
