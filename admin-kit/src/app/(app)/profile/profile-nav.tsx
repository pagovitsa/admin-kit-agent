'use client'

import { Bell, ShieldCheck, UserRound, type LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { cn } from '@/lib/cn'

interface ProfileSection {
  href: string
  title: string
  description: string
  icon: LucideIcon
}

const sections: readonly ProfileSection[] = [
  {
    href: '/profile/account',
    title: 'Account',
    description: 'Photo, name and contact details',
    icon: UserRound,
  },
  {
    href: '/profile/security',
    title: 'Security',
    description: 'Password, two-step sign-in and sessions',
    icon: ShieldCheck,
  },
  {
    href: '/profile/notifications',
    title: 'Notifications',
    description: 'Choose which emails you receive',
    icon: Bell,
  },
]

function ProfileNavLink({ section, isActive }: { section: ProfileSection; isActive: boolean }) {
  const Icon = section.icon
  return (
    <Link
      href={section.href}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'flex items-start gap-3 rounded-xl p-2 ring-brand/20 outline-none',
        'transition-[background-color,box-shadow] duration-150 focus-visible:ring-4',
        isActive ? 'bg-muted' : 'hover:bg-subtle',
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-line bg-muted text-icon-muted"
      >
        <Icon className="size-5" strokeWidth={1.5} />
      </span>
      <span className="min-w-0 py-0.5">
        <span className="block truncate text-sm leading-5 font-semibold text-fg">
          {section.title}
        </span>
        <span className="block text-xs leading-4 text-fg-subtle">{section.description}</span>
      </span>
    </Link>
  )
}

/** Left pane of the profile card: one row per settings section, the current one marked. */
export function ProfileNav() {
  const pathname = usePathname()
  return (
    <nav
      aria-label="Profile sections"
      className="shrink-0 border-b border-line px-3 py-4 lg:w-80 lg:border-e lg:border-b-0 lg:py-6"
    >
      <ul className="flex flex-col gap-2">
        {sections.map((section) => (
          <li key={section.href}>
            <ProfileNavLink
              section={section}
              isActive={pathname === section.href || pathname.startsWith(`${section.href}/`)}
            />
          </li>
        ))}
      </ul>
    </nav>
  )
}
