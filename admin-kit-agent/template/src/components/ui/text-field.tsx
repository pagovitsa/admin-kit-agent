'use client'

import { Search, X } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  Button as AriaButton,
  SearchField as AriaSearchField,
  TextArea as AriaTextArea,
  TextField as AriaTextField,
  composeRenderProps,
  type SearchFieldProps as AriaSearchFieldProps,
  type TextAreaProps,
  type TextFieldProps as AriaTextFieldProps,
  type ValidationResult,
} from 'react-aria-components'

import { buttonVariants } from '@/components/ui/button'
import {
  Description,
  FieldError,
  Input,
  Label,
  controlStyles,
  fieldStyles,
} from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { cn } from '@/lib/cn'

export interface TextFieldProps extends AriaTextFieldProps {
  label?: ReactNode
  description?: ReactNode
  errorMessage?: string | ((validation: ValidationResult) => string)
  placeholder?: string
}

/**
 * Single-line text field: `<TextField label="Email" type="email" name="email" isRequired />`.
 * Pass children (Label, Input or InputGroup, Description, FieldError) to compose the parts yourself;
 * without a visible label give it an `aria-label`.
 */
export function TextField({
  label,
  description,
  errorMessage,
  placeholder,
  className,
  children,
  ...props
}: TextFieldProps) {
  return (
    <AriaTextField
      {...props}
      className={composeRenderProps(className, (value) => cn(fieldStyles, value))}
    >
      {children ?? (
        <>
          {label ? <Label>{label}</Label> : null}
          <Input placeholder={placeholder} />
          {description ? <Description>{description}</Description> : null}
          <FieldError>{errorMessage}</FieldError>
        </>
      )}
    </AriaTextField>
  )
}

/** Multi-line control. It grows with its content from a 96px minimum. Use inside a text field root. */
export function TextArea({ className, ...props }: TextAreaProps) {
  return (
    <AriaTextArea
      {...props}
      className={composeRenderProps(className, (value) =>
        cn(
          controlStyles,
          'block field-sizing-content max-h-80 min-h-24 w-full min-w-0 resize-y px-3.5 py-2.5 leading-5',
          value,
        ),
      )}
    />
  )
}

export interface TextAreaFieldProps extends AriaTextFieldProps {
  label?: ReactNode
  description?: ReactNode
  errorMessage?: string | ((validation: ValidationResult) => string)
  placeholder?: string
  /** Visible lines before the user types; the 96px minimum still applies. */
  rows?: number
}

/** Labelled multi-line text field. Same props as TextField plus `rows`. */
export function TextAreaField({
  label,
  description,
  errorMessage,
  placeholder,
  rows,
  className,
  children,
  ...props
}: TextAreaFieldProps) {
  return (
    <AriaTextField
      {...props}
      className={composeRenderProps(className, (value) => cn(fieldStyles, value))}
    >
      {children ?? (
        <>
          {label ? <Label>{label}</Label> : null}
          <TextArea placeholder={placeholder} rows={rows} />
          {description ? <Description>{description}</Description> : null}
          <FieldError>{errorMessage}</FieldError>
        </>
      )}
    </AriaTextField>
  )
}

export interface SearchFieldProps extends AriaSearchFieldProps {
  label?: ReactNode
  description?: ReactNode
  errorMessage?: string | ((validation: ValidationResult) => string)
  placeholder?: string
}

/**
 * Search input with a leading icon and a clear button (Escape also clears, Enter calls `onSubmit`).
 * Without a visible label give it an `aria-label`, e.g. "Search orders".
 */
export function SearchField({
  label,
  description,
  errorMessage,
  placeholder,
  className,
  children,
  ...props
}: SearchFieldProps) {
  return (
    <AriaSearchField
      {...props}
      className={composeRenderProps(className, (value) => cn(fieldStyles, value))}
    >
      {children ?? (
        <>
          {label ? <Label>{label}</Label> : null}
          <InputGroup>
            <InputGroupAddon>
              <Search aria-hidden="true" strokeWidth={1.5} />
            </InputGroupAddon>
            <InputGroupInput
              placeholder={placeholder}
              className="pe-1 [&::-webkit-search-cancel-button]:hidden"
            />
            <AriaButton
              className={cn(
                buttonVariants({ variant: 'ghost', size: 'xs', square: true }),
                'me-1.5 text-icon-subtle group-data-empty:invisible',
              )}
            >
              <X aria-hidden="true" strokeWidth={1.5} />
            </AriaButton>
          </InputGroup>
          {description ? <Description>{description}</Description> : null}
          <FieldError>{errorMessage}</FieldError>
        </>
      )}
    </AriaSearchField>
  )
}
