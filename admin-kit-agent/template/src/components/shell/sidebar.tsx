import { uiText } from '@/config/messages'
import Link from 'next/link'

import { Logo } from './logo'
import { SidebarNav, SidebarRail } from './sidebar-nav'
import { SidebarToggle } from './sidebar-toggle'

const NAV_ID = 'sidebar-nav'

/**
 * Desktop sidebar (xl and up): 270px, or a 72px icon rail when collapsed. It has no background of
 * its own and sits on the canvas. Both layouts are rendered and the `group/shell` state on
 * ShellRoot shows one of them, so the stored choice needs no JavaScript to look right.
 */
export function Sidebar() {
  return (
    <aside className="hidden h-full w-[270px] shrink-0 flex-col overflow-hidden transition-[width] duration-300 ease-in-out group-data-[sidebar=collapsed]/shell:w-[72px] xl:flex">
      <div className="flex shrink-0 items-center justify-between px-4 pt-7 group-data-[sidebar=collapsed]/shell:flex-col group-data-[sidebar=collapsed]/shell:gap-4">
        <Link
          href="/"
          className="inline-flex rounded-lg ring-brand/20 outline-none focus-visible:ring-4"
        >
          <Logo className="group-data-[sidebar=collapsed]/shell:hidden" />
          <Logo
            variant="mark"
            className="hidden group-data-[sidebar=collapsed]/shell:inline-flex"
          />
        </Link>
        <SidebarToggle controls={NAV_ID} />
      </div>
      <nav
        id={NAV_ID}
        aria-label={uiText('Main')}
        className="mt-7 min-h-0 flex-1 scrollbar-thin overflow-x-hidden overflow-y-auto pb-6 group-data-[sidebar=collapsed]/shell:mt-5"
      >
        <SidebarNav className="w-[270px] px-4 group-data-[sidebar=collapsed]/shell:hidden" />
        <SidebarRail className="hidden w-[72px] group-data-[sidebar=collapsed]/shell:block" />
      </nav>
    </aside>
  )
}
