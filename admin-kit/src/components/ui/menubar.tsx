'use client'

import { cn } from '@/lib/cn'
import { Toolbar } from 'react-aria-components'
import { Button } from './button'
import type { MenuAction } from './context-menu'
import { MenuTrigger, Menu, MenuItem } from './menu'

/** Arrow-key toolbar of menu triggers. */
export function Menubar({
  className,
  label,
  menus,
}: {
  className?: string
  label: string
  menus: { label: string; actions: MenuAction[] }[]
}) {
  return (
    <Toolbar
      aria-label={label}
      className={cn('flex flex-wrap gap-1 rounded-lg border border-line p-1', className)}
    >
      {menus.map((menu) => (
        <MenuTrigger key={menu.label}>
          <Button variant="ghost" size="sm">
            {menu.label}
          </Button>
          <Menu placement="bottom start" aria-label={menu.label}>
            {menu.actions.map((action) => (
              <MenuItem
                key={action.id}
                id={action.id}
                isDisabled={action.disabled}
                onAction={action.onSelect}
              >
                {action.label}
              </MenuItem>
            ))}
          </Menu>
        </MenuTrigger>
      ))}
    </Toolbar>
  )
}
