'use client'

import { ChevronDown, LogOut, Settings, User } from 'lucide-react'
import { Header } from 'react-aria-components'
import { toast } from 'sonner'

import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Menu, MenuItem, MenuSection, MenuSeparator, MenuTrigger } from '@/components/ui/menu'

/** Sample signed-in user; replace with the session once authentication exists. */
const user = { name: 'Alex Morgan', email: 'alex.morgan@example.com' }

/**
 * Account menu in the header: who is signed in, then Profile, Settings and Sign out.
 *
 * The trigger is named "{name}, account menu", which starts with the name shown on wide screens.
 * The avatar is a picture of the same person, so it is drawn over the button's leading padding
 * rather than inside it: its initials are not a second label for the button.
 */
export function UserMenu() {
  return (
    <MenuTrigger>
      <div className="relative inline-flex shrink-0">
        <Button
          variant="ghost"
          size="lg"
          aria-label={`${user.name}, account menu`}
          className="group/user gap-2.5 ps-9 pe-1 ring-brand/20 xl:ps-11.5 xl:pe-2.5 [&_svg]:size-4"
        >
          <span className="max-w-40 truncate text-fg max-xl:hidden">{user.name}</span>
          <ChevronDown
            aria-hidden="true"
            strokeWidth={1.5}
            className="text-icon-subtle transition-transform duration-200 group-aria-expanded/user:rotate-180 max-xl:hidden"
          />
        </Button>
        <Avatar
          name={user.name}
          size={32}
          shape="rounded"
          aria-hidden="true"
          className="pointer-events-none absolute start-1 top-1/2 -translate-y-1/2"
        />
      </div>
      <Menu placement="bottom end" popoverClassName="w-64">
        <MenuSection aria-label="Account">
          <Header className="-mx-1.5 -mt-1.5 mb-1.5 flex items-center gap-3 border-b border-line-overlay px-4 py-3">
            <Avatar name={user.name} size={40} shape="rounded" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block truncate text-sm leading-5 font-medium text-fg">
                {user.name}
              </span>
              <span className="block truncate text-xs leading-4 text-fg-subtle">{user.email}</span>
            </span>
          </Header>
          <MenuItem href="/profile" icon={<User strokeWidth={1.5} />}>
            Profile
          </MenuItem>
          <MenuItem
            icon={<Settings strokeWidth={1.5} />}
            onAction={() => toast('Settings are not part of this demo yet.')}
          >
            Settings
          </MenuItem>
        </MenuSection>
        <MenuSeparator />
        <MenuItem
          icon={<LogOut strokeWidth={1.5} />}
          onAction={() => toast('Sign out is a demo action. Connect it to your auth provider.')}
        >
          Sign out
        </MenuItem>
      </Menu>
    </MenuTrigger>
  )
}
