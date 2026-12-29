'use client'

import { uiText } from '@/config/messages'
import type { ReactNode } from 'react'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/cn'

import { sidebarInitScript, useSidebarCollapsed } from './sidebar-state'

/**
 * Outermost element of the app shell. It carries `data-sidebar="expanded|collapsed"` as the
 * `group/shell` state that the sidebar's CSS reads, so the stored choice is applied before hydration.
 * The skip link is its first focusable element.
 */
export function ShellRoot({ children, className }: { children: ReactNode; className?: string }) {
  const collapsed = useSidebarCollapsed()

  return (
    <div
      data-sidebar={collapsed ? 'collapsed' : 'expanded'}
      suppressHydrationWarning
      className={cn('group/shell flex h-full', className)}
    >
      <script
        // Only the server-rendered copy has to run; on the client the store is read directly.
        type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: sidebarInitScript }}
      />
      <a
        href="#main"
        className={cn(
          buttonVariants({ variant: 'primary', size: 'md' }),
          'fixed top-3 left-3 z-50 -translate-y-[200%] focus-visible:translate-y-0',
        )}
      >
        {uiText('Skip to content')}
      </a>
      {children}
    </div>
  )
}
