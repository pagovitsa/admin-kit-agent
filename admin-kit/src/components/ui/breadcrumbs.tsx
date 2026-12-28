'use client'

import { ChevronRight } from 'lucide-react'
import NextLink from 'next/link'
import { createContext, use, type ReactNode } from 'react'
import {
  Breadcrumb as AriaBreadcrumb,
  Breadcrumbs as AriaBreadcrumbs,
  Link as AriaLink,
  composeRenderProps,
  type BreadcrumbProps as AriaBreadcrumbProps,
  type BreadcrumbsProps as AriaBreadcrumbsProps,
} from 'react-aria-components'

import { settleStreamedChildren } from '@/components/ui/collection-children'
import { cn } from '@/lib/cn'

export type BreadcrumbSeparator = 'chevron' | 'slash' | 'dot'

const BreadcrumbSeparatorContext = createContext<BreadcrumbSeparator>('chevron')

export interface BreadcrumbsProps<T extends object> extends AriaBreadcrumbsProps<T> {
  /** Mark drawn between items. */
  separator?: BreadcrumbSeparator
  /** Name of the navigation landmark. */
  'aria-label'?: string
}

/**
 * Trail from the section root to the current page, as a navigation landmark with an ordered list.
 * The last `Breadcrumb` is the current page (`aria-current="page"`) and is not a link.
 */
export function Breadcrumbs<T extends object>({
  separator = 'chevron',
  'aria-label': ariaLabel = 'Breadcrumb',
  className,
  ...props
}: BreadcrumbsProps<T>) {
  settleStreamedChildren(props.children)

  return (
    <BreadcrumbSeparatorContext value={separator}>
      <nav aria-label={ariaLabel} className="min-w-0">
        <AriaBreadcrumbs
          {...props}
          className={cn(
            'flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-sm leading-5 font-medium',
            className,
          )}
        />
      </nav>
    </BreadcrumbSeparatorContext>
  )
}

function BreadcrumbSeparatorMark() {
  const separator = use(BreadcrumbSeparatorContext)

  if (separator === 'slash') {
    return (
      <span aria-hidden="true" className="text-fg-disabled select-none">
        /
      </span>
    )
  }

  if (separator === 'dot') {
    return <span aria-hidden="true" className="mx-1 size-1 shrink-0 rounded-full bg-fg-disabled" />
  }

  return (
    <ChevronRight
      aria-hidden="true"
      strokeWidth={1.5}
      className="size-4 shrink-0 text-icon-subtle"
    />
  )
}

export interface BreadcrumbProps extends Omit<AriaBreadcrumbProps, 'children'> {
  children: ReactNode
  /** Destination, navigated on the client through next/link. Leave it out on the current page. */
  href?: string
}

/** One step in the trail. */
export function Breadcrumb({ href, children, className, ...props }: BreadcrumbProps) {
  return (
    <AriaBreadcrumb
      {...props}
      className={composeRenderProps(className, (value) =>
        cn('flex min-w-0 items-center gap-1.5', value),
      )}
    >
      {({ isCurrent }) => (
        <>
          <AriaLink
            href={href}
            render={(domProps) =>
              'href' in domProps ? <NextLink {...domProps} /> : <span {...domProps} />
            }
            className={cn(
              'max-w-60 truncate rounded-sm outline-none',
              'transition-[color,box-shadow] duration-150',
              'data-focus-visible:ring-4 data-focus-visible:ring-brand/20',
              isCurrent ? 'text-fg' : 'text-fg-subtle data-hovered:text-fg',
            )}
          >
            {children}
          </AriaLink>
          {isCurrent ? null : <BreadcrumbSeparatorMark />}
        </>
      )}
    </AriaBreadcrumb>
  )
}
