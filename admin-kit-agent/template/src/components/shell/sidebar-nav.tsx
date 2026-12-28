'use client'

import { Ellipsis } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { useId } from 'react'

import { isNavGroup, navigation } from '@/config/navigation'
import { cn } from '@/lib/cn'

import { NavGroup, NavLink, NavRailLink } from './nav-item'

export interface SidebarNavProps {
  /** Called when a link is followed, e.g. to close the mobile sheet. */
  onNavigate?: () => void
  className?: string
}

/** Full navigation tree: labelled sections, links and collapsible groups. Place it inside a `<nav>`. */
export function SidebarNav({ onNavigate, className }: SidebarNavProps) {
  const pathname = usePathname()
  const baseId = useId()

  return (
    <div className={cn('space-y-6', className)}>
      {navigation.map((section, index) => {
        const labelId = `${baseId}-section-${index}`
        return (
          <div key={section.label}>
            <p id={labelId} className="mb-4 px-3 text-xs leading-4 text-fg-subtle uppercase">
              {section.label}
            </p>
            <ul aria-labelledby={labelId} className="space-y-1">
              {section.items.map((item) => (
                <li key={item.label}>
                  {isNavGroup(item) ? (
                    <NavGroup item={item} pathname={pathname} onNavigate={onNavigate} />
                  ) : (
                    <NavLink item={item} pathname={pathname} onNavigate={onNavigate} />
                  )}
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}

/** Icon-only navigation for the collapsed sidebar: one entry per top-level item. */
export function SidebarRail({ className }: { className?: string }) {
  const pathname = usePathname()

  return (
    <div className={cn('px-[15px]', className)}>
      {navigation.map((section, index) => (
        <div key={section.label}>
          <div
            aria-hidden="true"
            className={cn(
              'flex items-center justify-center pb-4 text-icon-muted',
              index > 0 && 'pt-6',
            )}
          >
            <Ellipsis strokeWidth={1.5} className="size-4.5" />
          </div>
          <ul aria-label={section.label} className="space-y-1.5">
            {section.items.map((item) => (
              <li key={item.label}>
                <NavRailLink item={item} pathname={pathname} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
