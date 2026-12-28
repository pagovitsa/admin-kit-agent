'use client'

import { cva, type VariantProps } from 'class-variance-authority'
import { Eye, EyeOff } from 'lucide-react'
import { useState, type ComponentProps, type ReactNode } from 'react'
import {
  Input as AriaInput,
  TextField as AriaTextField,
  composeRenderProps,
  type GroupProps,
  type InputProps,
  type TextFieldProps as AriaTextFieldProps,
  type ValidationResult,
} from 'react-aria-components'

import { Button, IconButton, type ButtonProps } from '@/components/ui/button'
import { Description, FieldError, FieldGroup, Label, fieldStyles } from '@/components/ui/field'
import { cn } from '@/lib/cn'

/**
 * Bordered row for an input with addons. Place it inside a field root (TextField, SearchField…):
 * it follows the field's invalid and disabled state and shows the focus halo for any focused child.
 */
export function InputGroup({ className, ...props }: GroupProps) {
  return (
    <FieldGroup
      {...props}
      className={composeRenderProps(className, (value) =>
        cn(
          'group-data-invalid:border-danger group-data-invalid:data-focus-within:ring-danger/20',
          'group-data-disabled:cursor-not-allowed group-data-disabled:bg-disabled group-data-disabled:text-fg-disabled',
          value,
        ),
      )}
    />
  )
}

/** Borderless input that fills an InputGroup; the group draws the box and the focus halo. */
export function InputGroupInput({ className, ...props }: InputProps) {
  return (
    <AriaInput
      {...props}
      className={composeRenderProps(className, (value) =>
        cn(
          'h-full min-w-0 flex-1 bg-transparent px-3.5 text-sm text-fg outline-none',
          'placeholder:text-fg-subtle',
          'data-disabled:cursor-not-allowed data-disabled:text-fg-disabled',
          value,
        ),
      )}
    />
  )
}

const addonVariants = cva(
  'flex h-full shrink-0 items-center text-sm leading-5 whitespace-nowrap text-fg-subtle select-none group-data-disabled:text-fg-disabled [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      /** `plain` for an icon or short unit; `filled` for a text prefix or suffix such as "https://". */
      variant: { plain: '', filled: 'bg-subtle px-3' },
      /** Which edge of the group the addon sits on. */
      align: { start: '', end: '' },
    },
    compoundVariants: [
      { variant: 'plain', align: 'start', className: '-me-1.5 ps-3.5' },
      { variant: 'plain', align: 'end', className: '-ms-1.5 pe-3.5' },
      { variant: 'filled', align: 'start', className: 'border-e border-line' },
      { variant: 'filled', align: 'end', className: 'border-s border-line' },
    ],
    defaultVariants: { variant: 'plain', align: 'start' },
  },
)

export interface InputGroupAddonProps
  extends ComponentProps<'span'>, VariantProps<typeof addonVariants> {}

/**
 * Non-interactive addon: a leading icon, a unit, or a text prefix. Icons inside must be
 * `aria-hidden`; text addons are read as part of the page, so keep the field label complete without them.
 */
export function InputGroupAddon({ variant, align, className, ...props }: InputGroupAddonProps) {
  return <span {...props} className={cn(addonVariants({ variant, align }), className)} />
}

/** Text button at the trailing edge of an InputGroup (Copy, Apply, Send…). */
export function InputGroupButton({
  variant = 'ghost',
  size = 'sm',
  className,
  ...props
}: ButtonProps) {
  return (
    <Button
      {...props}
      variant={variant}
      size={size}
      className={composeRenderProps(className, (value) =>
        cn('mx-1 focus-visible:ring-2 data-focus-visible:ring-2', value),
      )}
    />
  )
}

/** Keyboard hint at the trailing edge, e.g. ⌘K. Visual hint only: wire the shortcut yourself. */
export function InputGroupKbd({ className, ...props }: ComponentProps<'kbd'>) {
  return (
    <kbd
      {...props}
      className={cn(
        'me-2.5 inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-md border border-line bg-subtle px-1.5 font-sans text-xs leading-4 font-medium text-fg-subtle select-none',
        className,
      )}
    />
  )
}

export interface PasswordFieldProps extends Omit<AriaTextFieldProps, 'type' | 'children'> {
  label?: ReactNode
  description?: ReactNode
  errorMessage?: string | ((validation: ValidationResult) => string)
  placeholder?: string
  /** Name used by the show/hide button, e.g. "confirm password". Set it when a form has two password fields. */
  toggleSubject?: string
}

/**
 * Password input with a show/hide toggle. Pass `autoComplete="current-password"` or
 * `"new-password"` so password managers can fill it.
 */
export function PasswordField({
  label,
  description,
  errorMessage,
  placeholder,
  toggleSubject = 'password',
  className,
  ...props
}: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false)

  return (
    <AriaTextField
      {...props}
      type={isVisible ? 'text' : 'password'}
      className={composeRenderProps(className, (value) => cn(fieldStyles, value))}
    >
      {label ? <Label>{label}</Label> : null}
      <InputGroup>
        <InputGroupInput placeholder={placeholder} />
        <IconButton
          aria-label={`${isVisible ? 'Hide' : 'Show'} ${toggleSubject}`}
          size="sm"
          isDisabled={props.isDisabled}
          onPress={() => setIsVisible((visible) => !visible)}
          className="me-1 focus-visible:ring-2 data-focus-visible:ring-2"
        >
          {isVisible ? <EyeOff strokeWidth={1.5} /> : <Eye strokeWidth={1.5} />}
        </IconButton>
      </InputGroup>
      {description ? <Description>{description}</Description> : null}
      <FieldError>{errorMessage}</FieldError>
    </AriaTextField>
  )
}
