'use client'

import { cn } from '@/lib/cn'
import { useState, type ReactNode } from 'react'
import { Button } from './button'
import { MenuTrigger, Menu, MenuItem } from './menu'

export type MenuAction = { id: string; label: string; disabled?: boolean; onSelect: () => void }
/** The visible trigger also works on touch and keyboards. */
export function ContextMenu({
  className,
  label,
  actions,
  children,
}: {
  className?: string
  label: string
  actions: MenuAction[]
  children: ReactNode
}) {
  const [open, setOpen] = useState(false)
  return (
    <div
      className={cn(
        'flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line p-3',
        className,
      )}
      onContextMenu={(e) => {
        e.preventDefault()
        setOpen(true)
      }}
      onKeyDown={(e) => {
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault()
          setOpen(true)
        }
      }}
    >
      {children}
      <MenuTrigger isOpen={open} onOpenChange={setOpen}>
        <Button variant="secondary" size="sm">
          {label}
        </Button>
        <Menu aria-label={label}>
          {actions.map((item) => (
            <MenuItem
              key={item.id}
              id={item.id}
              isDisabled={item.disabled}
              onAction={item.onSelect}
            >
              {item.label}
            </MenuItem>
          ))}
        </Menu>
      </MenuTrigger>
    </div>
  )
}
