'use client'

import { cva, type VariantProps } from 'class-variance-authority'
import { LoaderCircle } from 'lucide-react'
import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import {
  Button as AriaButton,
  composeRenderProps,
  type ButtonProps as AriaButtonProps,
} from 'react-aria-components'

import { cn } from '@/lib/cn'

/**
 * Shared look for anything button-shaped (Button, IconButton, ButtonLink).
 * Focus is a soft halo; press nudges 1px; outline variants are 1px taller-looking via border.
 */
export const buttonVariants = cva(
  [
    'inline-flex shrink-0 items-center justify-center rounded-lg text-sm font-medium whitespace-nowrap select-none',
    'transition-[background-color,border-color,color,box-shadow] duration-150 outline-none',
    'focus-visible:ring-4 data-focus-visible:ring-4',
    'data-pressed:translate-y-px',
    'disabled:pointer-events-none data-disabled:pointer-events-none',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        primary:
          'bg-brand text-on-brand ring-brand/20 hover:bg-brand-hover data-disabled:bg-disabled data-disabled:text-fg-disabled data-hovered:bg-brand-hover',
        secondary:
          'border border-line-strong bg-control text-fg-control shadow-xs ring-fg-subtle/15 hover:bg-control-hover data-disabled:bg-disabled data-disabled:text-fg-disabled data-disabled:shadow-none data-hovered:bg-control-hover',
        ghost:
          'text-fg-control ring-fg-subtle/15 hover:bg-control-hover data-disabled:text-fg-disabled data-hovered:bg-control-hover',
        danger:
          'bg-danger-solid text-on-brand ring-danger/20 hover:bg-danger-solid-hover data-disabled:bg-disabled data-disabled:text-fg-disabled data-hovered:bg-danger-solid-hover',
        'danger-secondary':
          'border border-danger bg-tone-danger-bg text-tone-danger-fg ring-danger/20 hover:bg-danger/15 data-disabled:border-line data-disabled:bg-disabled data-disabled:text-fg-disabled data-hovered:bg-danger/15',
        success:
          'bg-success-solid text-on-brand ring-success/20 hover:bg-success-solid-hover data-disabled:bg-disabled data-disabled:text-fg-disabled data-hovered:bg-success-solid-hover',
      },
      size: {
        xs: 'h-7 gap-1.5 px-2 [&_svg]:size-4',
        sm: 'h-8 gap-1.5 px-3 [&_svg]:size-4',
        md: 'h-9 gap-2 px-3.5 [&_svg]:size-5',
        lg: 'h-10 gap-2 px-3.5 [&_svg]:size-5',
        xl: 'h-11 gap-2 px-4 [&_svg]:size-5',
        '2xl': 'h-12 gap-2.5 px-5 text-base [&_svg]:size-6',
      },
      /** Square, for a single icon. Use through IconButton so a label is required. */
      square: { true: 'px-0', false: '' },
    },
    compoundVariants: [
      { square: true, size: 'xs', className: 'w-7' },
      { square: true, size: 'sm', className: 'w-8' },
      { square: true, size: 'md', className: 'w-9' },
      { square: true, size: 'lg', className: 'w-10' },
      { square: true, size: 'xl', className: 'w-11' },
      { square: true, size: '2xl', className: 'w-12' },
    ],
    defaultVariants: { variant: 'primary', size: 'md', square: false },
  },
)

export type ButtonVariants = Omit<VariantProps<typeof buttonVariants>, 'square'>

export interface ButtonProps extends Omit<AriaButtonProps, 'children'>, ButtonVariants {
  children?: ReactNode
}

/**
 * Action button. Pass `isPending` while a request runs: it shows a spinner,
 * blocks repeat presses and announces the pending state.
 */
export function Button({ variant, size, className, children, ...props }: ButtonProps) {
  return (
    <AriaButton
      {...props}
      className={composeRenderProps(className, (value) =>
        cn(buttonVariants({ variant, size }), value),
      )}
    >
      {composeRenderProps(children, (value, { isPending }) => (
        <>
          {isPending ? <LoaderCircle aria-hidden="true" className="animate-spin" /> : null}
          {value}
        </>
      ))}
    </AriaButton>
  )
}

export interface IconButtonProps
  extends Omit<AriaButtonProps, 'children' | 'aria-label'>, ButtonVariants {
  /** Required: says what the button does and to what, e.g. "Remove Ada Lovelace". */
  'aria-label': string
  /** The icon. It is hidden from assistive technology automatically. */
  children: ReactNode
}

/** Icon-only button. The accessible name is mandatory at the type level. */
export function IconButton({
  variant = 'ghost',
  size,
  className,
  children,
  ...props
}: IconButtonProps) {
  return (
    <AriaButton
      {...props}
      className={composeRenderProps(className, (value) =>
        cn(buttonVariants({ variant, size, square: true }), value),
      )}
    >
      {composeRenderProps(children, (value, { isPending }) => (
        <span aria-hidden="true" className="contents">
          {isPending ? <LoaderCircle className="animate-spin" /> : value}
        </span>
      ))}
    </AriaButton>
  )
}

export interface ButtonLinkProps extends ComponentProps<typeof Link>, ButtonVariants {}

/** Navigation that looks like a button. Use for anything that changes the URL. */
export function ButtonLink({ variant, size, className, ...props }: ButtonLinkProps) {
  return <Link {...props} className={cn(buttonVariants({ variant, size }), className)} />
}
