import { Mail, Phone, UserRound } from 'lucide-react'

import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { ButtonLink } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/cn'

import { departmentTones, type TeamMember } from '../data'

/** Icon links to reach one person: email, phone and their profile. Each link names the person. */
export function ContactLinks({ member, className }: { member: TeamMember; className?: string }) {
  return (
    <div className={cn('flex shrink-0 items-center gap-1', className)}>
      <ButtonLink
        href={`mailto:${member.email}`}
        variant="ghost"
        size="sm"
        className="w-8 px-0 text-icon-subtle hover:text-icon"
        aria-label={`Email ${member.name}`}
      >
        <Mail aria-hidden="true" strokeWidth={1.5} />
      </ButtonLink>
      <ButtonLink
        href={`tel:${member.phone}`}
        variant="ghost"
        size="sm"
        className="w-8 px-0 text-icon-subtle hover:text-icon"
        aria-label={`Call ${member.name}`}
      >
        <Phone aria-hidden="true" strokeWidth={1.5} />
      </ButtonLink>
      <ButtonLink
        href="/profile"
        variant="ghost"
        size="sm"
        className="w-8 px-0 text-icon-subtle hover:text-icon"
        aria-label={`View the profile of ${member.name}`}
      >
        <UserRound aria-hidden="true" strokeWidth={1.5} />
      </ButtonLink>
    </div>
  )
}

/** Style 1: centred card with a large avatar. */
export function CentredMemberCard({ member }: { member: TeamMember }) {
  return (
    <Card className="flex min-w-0 flex-col items-center text-center">
      <Avatar name={member.name} size={64} status={member.status} />
      <h3 className="mt-4 max-w-full text-base leading-6 font-semibold tracking-[-0.2px] wrap-anywhere text-fg">
        {member.name}
      </h3>
      <p className="text-sm leading-5 text-fg-subtle">{member.role}</p>
      <ContactLinks member={member} className="mt-4" />
    </Card>
  )
}

/** Style 2: compact horizontal card, avatar on the left and contact links on the right. */
export function InlineMemberCard({ member }: { member: TeamMember }) {
  return (
    <Card className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-3">
      <div className="flex min-w-0 flex-1 basis-44 items-center gap-3">
        <Avatar name={member.name} size={48} shape="rounded" />
        <div className="min-w-0">
          <h3 className="truncate text-sm leading-5 font-semibold text-fg" title={member.name}>
            {member.name}
          </h3>
          <p className="truncate text-sm leading-5 text-fg-subtle">{member.role}</p>
        </div>
      </div>
      <ContactLinks member={member} />
    </Card>
  )
}

/** Style 3: card with a tinted band, a department badge and a short bio. */
export function ProfileMemberCard({ member }: { member: TeamMember }) {
  return (
    <Card padding="none" className="flex min-w-0 flex-col">
      <div aria-hidden="true" className="h-16 bg-tone-brand-bg" />
      <div className="flex flex-1 flex-col px-5 pb-5">
        <Avatar name={member.name} size={56} className="-mt-7 ring-4 ring-card" />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <h3 className="min-w-0 text-base leading-6 font-semibold tracking-[-0.2px] wrap-anywhere text-fg">
            {member.name}
          </h3>
          <Badge tone={departmentTones[member.department]}>{member.department}</Badge>
        </div>
        <p className="text-sm leading-5 text-fg-subtle">{member.role}</p>
        <p className="mt-3 flex-1 text-sm leading-5 text-pretty text-fg-muted">{member.bio}</p>
        <ContactLinks member={member} className="-ms-2 mt-4" />
      </div>
    </Card>
  )
}

/** Style 4: one row of a directory list inside a single card. */
export function MemberRow({ member }: { member: TeamMember }) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
      <div className="flex min-w-0 flex-1 basis-52 items-center gap-3">
        <Avatar name={member.name} size={40} status={member.status} />
        <div className="min-w-0">
          <h3 className="truncate text-sm leading-5 font-medium text-fg" title={member.name}>
            {member.name}
          </h3>
          <p className="truncate text-xs leading-4 text-fg-subtle">{member.email}</p>
        </div>
      </div>
      <p className="min-w-0 basis-40 truncate text-sm leading-5 text-fg-muted">{member.role}</p>
      <Badge tone={departmentTones[member.department]}>{member.department}</Badge>
      <ContactLinks member={member} />
    </li>
  )
}
