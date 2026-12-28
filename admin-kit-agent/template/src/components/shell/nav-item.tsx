'use client'

import { ChevronDown } from 'lucide-react'
import NextLink from 'next/link'
import { useState } from 'react'
import { Link as AriaLink } from 'react-aria-components'

import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Tooltip, TooltipTrigger } from '@/components/ui/tooltip'
import {
  getItemHref,
  isActive,
  isItemActive,
  type NavChild,
  type NavGroupItem,
  type NavItem,
  type NavLinkItem,
} from '@/config/navigation'
import { cn } from '@/lib/cn'

/** The halo is inset because every nav item sits inside a clipping scroll or collapse container. */
const itemBase =
  'group/nav-item flex w-full min-w-0 items-center gap-3 rounded-lg px-3 py-2 text-sm leading-5 font-medium ring-brand/20 outline-none ring-inset transition-colors duration-150'
const itemIdle = 'text-fg-muted'
const itemActive = 'bg-tint text-fg'
const linkStates = 'hover:bg-tint hover:text-fg focus-visible:ring-4'
const iconBase = 'size-4.5 shrink-0 transition-colors duration-150'

export interface NavItemProps<T> {
  item: T
  pathname: string
  /** Called when a link is followed, e.g. to close the mobile sheet. */
  onNavigate?: () => void
}

/** Top-level page link with its icon. */
export function NavLink({ item, pathname, onNavigate }: NavItemProps<NavLinkItem>) {
  const active = isActive(pathname, item.href)

  return (
    <NextLink
      href={item.href}
      aria-current={active ? 'page' : undefined}
      onClick={onNavigate}
      className={cn(itemBase, linkStates, active ? itemActive : itemIdle)}
    >
      <item.icon
        aria-hidden="true"
        strokeWidth={1.5}
        className={cn(
          iconBase,
          active ? 'text-icon-muted' : 'text-icon-subtle group-hover/nav-item:text-icon-muted',
        )}
      />
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
    </NextLink>
  )
}

/** Child page link inside a group: indented, no icon. */
export function NavChildLink({ item, pathname, onNavigate }: NavItemProps<NavChild>) {
  const active = isActive(pathname, item.href)

  return (
    <NextLink
      href={item.href}
      aria-current={active ? 'page' : undefined}
      onClick={onNavigate}
      className={cn(itemBase, linkStates, active ? itemActive : itemIdle)}
    >
      <span className="min-w-0 flex-1 truncate">{item.label}</span>
    </NextLink>
  )
}

/** Collapsible group of child pages. It opens by itself whenever the current route moves into it. */
export function NavGroup({ item, pathname, onNavigate }: NavItemProps<NavGroupItem>) {
  const active = isItemActive(pathname, item)
  const [expanded, setExpanded] = useState(active)
  const [wasActive, setWasActive] = useState(active)

  if (active !== wasActive) {
    setWasActive(active)
    if (active) setExpanded(true)
  }

  return (
    <Collapsible isExpanded={expanded} onExpandedChange={setExpanded}>
      <CollapsibleTrigger
        className={cn(
          itemBase,
          'data-hovered:bg-tint data-hovered:text-fg',
          active ? itemActive : itemIdle,
        )}
      >
        <item.icon
          aria-hidden="true"
          strokeWidth={1.5}
          className={cn(
            iconBase,
            active
              ? 'text-icon-muted'
              : 'text-icon-subtle group-data-hovered/nav-item:text-icon-muted',
          )}
        />
        <span className="min-w-0 flex-1 truncate">{item.label}</span>
        <ChevronDown
          aria-hidden="true"
          strokeWidth={1.5}
          className="size-4.5 shrink-0 text-icon-subtle transition-transform duration-200 group-data-expanded/collapsible:rotate-180"
        />
      </CollapsibleTrigger>
      <CollapsiblePanel>
        <ul className="space-y-1 pt-1 pl-7.5">
          {item.children.map((child) => (
            <li key={child.href}>
              <NavChildLink item={child} pathname={pathname} onNavigate={onNavigate} />
            </li>
          ))}
        </ul>
      </CollapsiblePanel>
    </Collapsible>
  )
}

/** Icon-only entry for the collapsed sidebar. The tooltip shows the label; a group leads to its first page. */
export function NavRailLink({ item, pathname }: Omit<NavItemProps<NavItem>, 'onNavigate'>) {
  const active = isItemActive(pathname, item)
  const href = getItemHref(item)

  return (
    <TooltipTrigger delay={300} closeDelay={0}>
      <AriaLink
        href={href}
        aria-label={item.label}
        aria-current={active && isActive(pathname, href) ? 'page' : undefined}
        className={cn(
          'flex items-center justify-center rounded-lg px-3 py-2.5 ring-brand/20 transition-colors duration-150 outline-none ring-inset',
          'data-focus-visible:ring-4 data-hovered:bg-tint data-hovered:text-icon-muted',
          active ? 'bg-tint text-icon-muted' : 'text-icon-subtle',
        )}
      >
        <item.icon aria-hidden="true" strokeWidth={1.5} className="size-4.5 shrink-0" />
      </AriaLink>
      <Tooltip placement="right">{item.label}</Tooltip>
    </TooltipTrigger>
  )
}
