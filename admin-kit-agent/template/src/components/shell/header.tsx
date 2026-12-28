import Link from 'next/link'

import { HeaderSearch } from './header-search'
import { Logo } from './logo'
import { MobileNav } from './mobile-nav'
import { Notifications } from './notifications'
import { ThemeToggle } from './theme-toggle'
import { UserMenu } from './user-menu'

/**
 * Top bar of the content panel, 40px controls. On xl and up: page search on the left, actions on
 * the right. Below xl: menu button, centred logo, then the same actions.
 */
export function Header() {
  return (
    <header className="sticky top-0 z-40 flex w-full shrink-0 items-center gap-2.5 border-b border-line bg-panel px-2 py-4 lg:px-5">
      <MobileNav />
      <div className="flex min-w-0 flex-1 justify-center xl:hidden">
        <Link
          href="/"
          className="inline-flex rounded-lg ring-brand/20 outline-none focus-visible:ring-4"
        >
          <Logo variant="mark" className="sm:hidden" />
          <Logo className="max-sm:hidden" />
        </Link>
      </div>
      <HeaderSearch />
      <div className="flex shrink-0 items-center gap-2.5 xl:ml-auto">
        <ThemeToggle />
        <Notifications />
        <UserMenu />
      </div>
    </header>
  )
}
