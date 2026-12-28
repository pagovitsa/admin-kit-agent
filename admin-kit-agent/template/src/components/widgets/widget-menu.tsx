'use client'

import { Download, Ellipsis, RefreshCw } from 'lucide-react'

import { IconButton } from '@/components/ui/button'
import { Menu, MenuItem, MenuTrigger } from '@/components/ui/menu'

export interface WidgetMenuProps {
  /** Names the trigger after its widget, e.g. "Sales chart options". */
  label: string
  onRefresh: () => void
  /** Leave out while there is nothing to export (loading, error, empty). */
  onDownload?: () => void
}

/** Overflow menu in a dashboard card header: refresh the widget and export what it shows. */
export function WidgetMenu({ label, onRefresh, onDownload }: WidgetMenuProps) {
  return (
    <MenuTrigger>
      <IconButton aria-label={label} size="sm" className="text-icon-subtle data-hovered:text-icon">
        <Ellipsis strokeWidth={1.5} />
      </IconButton>
      <Menu>
        <MenuItem icon={<RefreshCw strokeWidth={1.5} />} onAction={onRefresh}>
          Refresh data
        </MenuItem>
        <MenuItem
          icon={<Download strokeWidth={1.5} />}
          isDisabled={!onDownload}
          onAction={onDownload}
        >
          Download CSV
        </MenuItem>
      </Menu>
    </MenuTrigger>
  )
}
