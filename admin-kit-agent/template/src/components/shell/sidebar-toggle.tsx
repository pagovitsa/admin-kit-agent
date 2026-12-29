'use client'

import { uiText } from '@/config/messages'
import { PanelLeft } from 'lucide-react'

import { IconButton } from '@/components/ui/button'

import { setSidebarCollapsed, useSidebarCollapsed } from './sidebar-state'

/** Collapses or expands the desktop sidebar and remembers the choice. `controls` is the id of the nav it affects. */
export function SidebarToggle({ controls }: { controls: string }) {
  const collapsed = useSidebarCollapsed()

  return (
    <IconButton
      aria-label={uiText('Toggle sidebar')}
      aria-expanded={!collapsed}
      aria-controls={controls}
      size="sm"
      onPress={() => setSidebarCollapsed(!collapsed)}
      className="text-icon-subtle ring-brand/20 data-hovered:text-icon-muted [&_svg]:size-4.5"
    >
      <PanelLeft strokeWidth={1.5} />
    </IconButton>
  )
}
