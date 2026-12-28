'use client'

import { cva, type VariantProps } from 'class-variance-authority'
import { Check, ChevronDown } from 'lucide-react'
import type { ReactElement, ReactNode } from 'react'
import {
  Button as AriaButton,
  Collection,
  Header,
  ListBox,
  ListBoxItem,
  ListBoxSection,
  Select as AriaSelect,
  SelectValue,
  composeRenderProps,
  type ListBoxItemProps,
  type ListBoxSectionProps,
  type SelectProps as AriaSelectProps,
  type ValidationResult,
} from 'react-aria-components'

import { Description, FieldError, Label, fieldStyles } from '@/components/ui/field'
import { Popover } from '@/components/ui/popover'
import { settleStreamedChildren } from '@/components/ui/collection-children'
import { cn } from '@/lib/cn'

const selectTriggerVariants = cva(
  [
    'group/trigger flex w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-line bg-control text-start text-sm text-fg shadow-xs',
    'transition-[background-color,border-color,box-shadow] duration-150 outline-none',
    'data-hovered:bg-control-hover',
    'data-focus-visible:border-brand data-focus-visible:ring-4 data-focus-visible:ring-brand/20',
    'aria-expanded:border-brand aria-expanded:ring-4 aria-expanded:ring-brand/20',
    'group-data-invalid:border-danger group-data-invalid:aria-expanded:ring-danger/20 group-data-invalid:data-focus-visible:ring-danger/20',
    'data-disabled:cursor-not-allowed data-disabled:bg-disabled data-disabled:text-fg-disabled data-disabled:shadow-none',
  ],
  {
    variants: {
      size: {
        sm: 'h-8 px-3',
        md: 'h-10 px-3.5',
      },
    },
    defaultVariants: { size: 'md' },
  },
)

export interface SelectProps<T extends object, M extends 'single' | 'multiple' = 'single'>
  extends Omit<AriaSelectProps<T, M>, 'children'>, VariantProps<typeof selectTriggerVariants> {
  label?: ReactNode
  description?: ReactNode
  errorMessage?: string | ((validation: ValidationResult) => string)
  /** Item objects for a dynamic list; `children` is then a function that renders one item. */
  items?: Iterable<T>
  children: ReactNode | ((item: T) => ReactElement)
}

/**
 * Pick one option (or several with `selectionMode="multiple"`) from a list. `value` is the `id`
 * of a SelectItem. Give it a `label` or an `aria-label`; `placeholder` shows while nothing is selected.
 */
export function Select<T extends object, M extends 'single' | 'multiple' = 'single'>({
  label,
  description,
  errorMessage,
  items,
  size,
  className,
  children,
  ...props
}: SelectProps<T, M>) {
  settleStreamedChildren(children)

  return (
    <AriaSelect
      {...props}
      className={composeRenderProps(className, (value) => cn(fieldStyles, value))}
    >
      {label ? <Label>{label}</Label> : null}
      <AriaButton className={selectTriggerVariants({ size })}>
        <SelectValue className="min-w-0 flex-1 truncate data-placeholder:text-fg-subtle [&_[slot=description]]:hidden [&_svg]:hidden" />
        <ChevronDown
          aria-hidden="true"
          strokeWidth={1.5}
          className="size-4 shrink-0 text-icon-subtle transition-transform duration-200 group-aria-expanded/trigger:rotate-180 group-data-disabled/trigger:text-fg-disabled"
        />
      </AriaButton>
      {description ? <Description>{description}</Description> : null}
      <FieldError>{errorMessage}</FieldError>
      <Popover
        offset={6}
        className="min-w-(--trigger-width) overflow-hidden rounded-lg border-line"
      >
        <ListBox
          items={items}
          className="max-h-[inherit] scrollbar-thin overflow-auto overscroll-contain p-1.5 outline-none"
        >
          {children}
        </ListBox>
      </Popover>
    </AriaSelect>
  )
}

/** Option of a Select. `id` is the value; plain-text children are used for typeahead. */
export function SelectItem({ className, children, textValue, ...props }: ListBoxItemProps) {
  return (
    <ListBoxItem
      {...props}
      textValue={textValue ?? (typeof children === 'string' ? children : undefined)}
      className={composeRenderProps(className, (value) =>
        cn(
          'group/item relative flex cursor-default items-center gap-2 rounded-md px-2.5 py-2 text-sm leading-5 text-fg-muted outline-none select-none',
          'data-focused:bg-muted data-focused:text-fg data-selected:text-fg',
          'data-disabled:text-fg-disabled',
          value,
        ),
      )}
    >
      {composeRenderProps(children, (value) => (
        <>
          <span className="min-w-0 flex-1 truncate">{value}</span>
          <Check
            aria-hidden="true"
            strokeWidth={1.5}
            className="size-4 shrink-0 text-icon opacity-0 group-data-selected/item:opacity-100"
          />
        </>
      ))}
    </ListBoxItem>
  )
}

export interface SelectSectionProps<T extends object> extends ListBoxSectionProps<T> {
  /** Visible heading. Without it, give the section an `aria-label`. */
  title?: string
}

/** Titled group of SelectItems, separated from the previous group by a rule. */
export function SelectSection<T extends object>({
  title,
  items,
  className,
  children,
  ...props
}: SelectSectionProps<T>) {
  return (
    <ListBoxSection
      {...props}
      className={cn(
        'not-first:mt-1.5 not-first:border-t not-first:border-line-overlay not-first:pt-1.5',
        className,
      )}
    >
      {title ? (
        <Header className="truncate px-2.5 py-1.5 text-xs leading-4 font-semibold text-fg-subtle">
          {title}
        </Header>
      ) : null}
      <Collection items={items}>{children}</Collection>
    </ListBoxSection>
  )
}
