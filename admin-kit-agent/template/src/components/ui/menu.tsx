'use client'

import { Check } from 'lucide-react'
import NextLink from 'next/link'
import type { ReactNode } from 'react'
import {
  Collection,
  Header,
  Keyboard,
  Menu as AriaMenu,
  MenuItem as AriaMenuItem,
  MenuSection as AriaMenuSection,
  MenuTrigger as AriaMenuTrigger,
  Separator as AriaSeparator,
  composeRenderProps,
  type MenuItemProps as AriaMenuItemProps,
  type MenuProps as AriaMenuProps,
  type MenuSectionProps as AriaMenuSectionProps,
  type MenuTriggerProps,
  type PopoverProps as AriaPopoverProps,
  type SeparatorProps,
} from 'react-aria-components'

import { Popover } from '@/components/ui/popover'
import { settleStreamedChildren } from '@/components/ui/collection-children'
import { cn } from '@/lib/cn'

/** Connects a pressable trigger (first child, e.g. a Button or a named IconButton) with a Menu (second child). */
export function MenuTrigger(props: MenuTriggerProps) {
  return <AriaMenuTrigger {...props} />
}

export interface MenuProps<T extends object> extends AriaMenuProps<T> {
  /** Where the menu opens relative to its trigger. */
  placement?: AriaPopoverProps['placement']
  /** Classes for the popover surface, e.g. a `min-w-*`. */
  popoverClassName?: string
}

/**
 * Dropdown list of actions. Arrow keys, Home/End, typeahead, Escape and focus return come from React Aria.
 * Renders its own popover, so place it directly inside `MenuTrigger`.
 */
export function Menu<T extends object>({
  placement = 'bottom end',
  popoverClassName,
  className,
  ...props
}: MenuProps<T>) {
  settleStreamedChildren(props.children)

  return (
    <Popover variant="menu" placement={placement} className={cn('min-w-44', popoverClassName)}>
      <AriaMenu
        {...props}
        className={composeRenderProps(className, (value) =>
          cn(
            'max-h-[inherit] scrollbar-thin overflow-y-auto overscroll-contain p-1.5 outline-none',
            value,
          ),
        )}
      />
    </Popover>
  )
}

export interface MenuItemProps extends Omit<AriaMenuItemProps, 'children'> {
  children: ReactNode
  /** Decorative leading icon (16px). */
  icon?: ReactNode
  /** Keyboard shortcut hint shown on the right, e.g. "⌘K". The shortcut itself is wired by the caller. */
  shortcut?: string
  /** `danger` for destructive actions such as Delete. */
  tone?: 'default' | 'danger'
}

/**
 * One action. With `href` it navigates through next/link; otherwise handle `onAction`.
 * In a Menu or MenuSection with a `selectionMode`, the selected items show a check.
 */
export function MenuItem({
  children,
  icon,
  shortcut,
  tone = 'default',
  className,
  textValue,
  ...props
}: MenuItemProps) {
  return (
    <AriaMenuItem
      textValue={textValue ?? (typeof children === 'string' ? children : undefined)}
      render={(domProps) =>
        'href' in domProps ? <NextLink {...domProps} /> : <div {...domProps} />
      }
      {...props}
      className={composeRenderProps(className, (value) =>
        cn(
          'group/menu-item flex min-h-9 cursor-default items-center gap-2.5 rounded-md px-3 py-2 text-sm leading-5 font-medium outline-none select-none',
          'transition-colors duration-150',
          'data-disabled:text-fg-disabled',
          tone === 'danger'
            ? 'text-danger data-focused:bg-tone-danger-bg data-focused:text-tone-danger-fg'
            : 'text-fg-muted data-focused:bg-muted data-focused:text-fg',
          value,
        ),
      )}
    >
      {({ selectionMode }) => (
        <>
          {icon ? (
            <span
              aria-hidden="true"
              className={cn(
                'flex shrink-0 items-center [&_svg]:size-4',
                'group-data-disabled/menu-item:text-fg-disabled',
                tone === 'danger'
                  ? 'text-current'
                  : 'text-icon-subtle group-data-focused/menu-item:text-icon-muted',
              )}
            >
              {icon}
            </span>
          ) : null}
          <span className="min-w-0 flex-1 truncate">{children}</span>
          {selectionMode === 'none' ? null : (
            <Check
              aria-hidden="true"
              strokeWidth={1.5}
              className="size-4 shrink-0 text-icon opacity-0 group-data-selected/menu-item:opacity-100"
            />
          )}
          {shortcut ? (
            <Keyboard className="ml-4 shrink-0 font-sans text-xs leading-4 font-normal text-fg-subtle group-data-disabled/menu-item:text-fg-disabled">
              {shortcut}
            </Keyboard>
          ) : null}
        </>
      )}
    </AriaMenuItem>
  )
}

export interface MenuSectionProps<T extends object> extends AriaMenuSectionProps<T> {
  /** Visible heading. Without it the section needs an `aria-label`. */
  title?: string
  /** Item objects for a dynamic section; `children` is then a render function. */
  items?: Iterable<T>
}

/** Group of related items with an optional heading. */
export function MenuSection<T extends object>({
  title,
  items,
  children,
  className,
  ...props
}: MenuSectionProps<T>) {
  return (
    <AriaMenuSection {...props} className={cn('not-first:mt-1.5', className)}>
      {title ? (
        <Header className="truncate px-3 pt-1.5 pb-1 text-xs leading-4 font-semibold text-fg-subtle">
          {title}
        </Header>
      ) : null}
      <Collection items={items}>{children}</Collection>
    </AriaMenuSection>
  )
}

/** Rule between groups of items. */
export function MenuSeparator({ className, ...props }: SeparatorProps) {
  return (
    <AriaSeparator {...props} className={cn('-mx-1.5 my-1.5 h-px bg-line-overlay', className)} />
  )
}
