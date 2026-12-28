'use client'

import { Menu } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

import { IconButton } from '@/components/ui/button'
import { Sheet, SheetClose, SheetTrigger } from '@/components/ui/sheet'
import { cn } from '@/lib/cn'

import { Logo } from './logo'
import { SidebarNav } from './sidebar-nav'

/** Hamburger button plus the navigation sheet used below xl. Following a link closes the sheet. */
export function MobileNav({ className }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <SheetTrigger isOpen={open} onOpenChange={setOpen}>
      <IconButton
        aria-label="Open main menu"
        size="lg"
        className={cn(
          'text-icon-subtle ring-brand/20 data-hovered:text-icon-muted xl:hidden',
          className,
        )}
      >
        <Menu strokeWidth={1.5} />
      </IconButton>
      <Sheet side="left" aria-label="Main menu" className="max-w-[270px] bg-panel">
        <div className="flex shrink-0 items-center justify-between px-4 pt-5">
          <Link
            href="/"
            onClick={close}
            className="inline-flex rounded-lg ring-brand/20 outline-none focus-visible:ring-4"
          >
            <Logo />
          </Link>
          <SheetClose aria-label="Close main menu" className="mr-0" />
        </div>
        <nav
          aria-label="Main"
          className="mt-6 min-h-0 flex-1 scrollbar-thin overflow-y-auto overscroll-contain px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
        >
          <SidebarNav onNavigate={close} />
        </nav>
      </Sheet>
    </SheetTrigger>
  )
}
