import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { Card } from '@/components/ui/card'

import {
  CentredMemberCard,
  InlineMemberCard,
  MemberRow,
  ProfileMemberCard,
} from './_components/team-cards'
import { team } from './data'

export const metadata: Metadata = {
  title: 'Teams',
  description: 'Four ways to present the people on a team.',
}

const firstFour = team.slice(0, 4)
const lastFour = team.slice(4)

function TeamSection({
  id,
  title,
  description,
  children,
}: {
  id: string
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section aria-labelledby={id} className="space-y-4">
      <div className="px-1">
        <h2 id={id} className="text-base leading-6 font-semibold tracking-[-0.2px] text-fg">
          {title}
        </h2>
        <p className="mt-0.5 text-sm leading-5 text-fg-subtle">{description}</p>
      </div>
      {children}
    </section>
  )
}

export default function TeamsPage() {
  return (
    <Page>
      <PageHeader title="Teams">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Pages</Breadcrumb>
          <Breadcrumb>Teams</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent className="space-y-8">
        <TeamSection
          id="team-centred"
          title="Centred cards"
          description="A large avatar with presence, for an about page."
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {firstFour.map((member) => (
              <CentredMemberCard key={member.id} member={member} />
            ))}
          </div>
        </TeamSection>
        <TeamSection
          id="team-inline"
          title="Compact cards"
          description="Avatar, name and contact links on one line."
        >
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {lastFour.map((member) => (
              <InlineMemberCard key={member.id} member={member} />
            ))}
          </div>
        </TeamSection>
        <TeamSection
          id="team-profile"
          title="Profile cards"
          description="A tinted band, the department and a short bio."
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {lastFour.map((member) => (
              <ProfileMemberCard key={member.id} member={member} />
            ))}
          </div>
        </TeamSection>
        <TeamSection
          id="team-directory"
          title="Directory list"
          description="Everyone in one card, for larger teams."
        >
          <Card padding="none" className="min-w-0">
            <ul className="divide-y divide-line-subtle">
              {team.map((member) => (
                <MemberRow key={member.id} member={member} />
              ))}
            </ul>
          </Card>
        </TeamSection>
      </PageContent>
    </Page>
  )
}
