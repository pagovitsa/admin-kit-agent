'use client'

import { useQuery } from '@tanstack/react-query'
import { UserPlus } from 'lucide-react'

import { Avatar } from '@/components/ui/avatar'
import { Badge, type BadgeTone } from '@/components/ui/badge'
import type { CsvRows } from '@/components/widgets/download-csv'
import { RankedList, RankedListSkeleton } from '@/components/widgets/ranked-list'
import { WidgetCard } from '@/components/widgets/widget-card'
import { formatDateTime } from '@/lib/format'
import type { Plan, SignUp, Simulation } from '@/services/saas'
import { recentSignUpsQueryOptions } from '@/services/saas/queries'

const plans: Record<Plan, { label: string; tone: BadgeTone }> = {
  starter: { label: 'Starter', tone: 'neutral' },
  team: { label: 'Team', tone: 'brand' },
  business: { label: 'Business', tone: 'violet' },
  enterprise: { label: 'Enterprise', tone: 'orange' },
}

const emptyContent = {
  icon: <UserPlus strokeWidth={1.5} />,
  title: 'No sign-ups yet',
  description: 'Share your sign-up link to see new accounts and the plan they picked.',
}

function hasNoSignUps(signUps: SignUp[]): boolean {
  return signUps.length === 0
}

function toCsv(signUps: SignUp[]): CsvRows {
  return [
    ['Name', 'Company', 'Plan', 'Signed up (UTC)'],
    ...signUps.map((signUp) => [signUp.name, signUp.company, plans[signUp.plan].label, signUp.at]),
  ]
}

function toItems(signUps: SignUp[]) {
  return signUps.map((signUp) => ({
    id: signUp.id,
    leading: <Avatar name={signUp.name} size={40} />,
    label: signUp.name,
    caption: `${signUp.company} · ${formatDateTime(signUp.at)}`,
    trailing: <Badge tone={plans[signUp.plan].tone}>{plans[signUp.plan].label}</Badge>,
  }))
}

/** The newest accounts with their company and plan. */
export function RecentSignUps({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(recentSignUpsQueryOptions({ simulate }))

  return (
    <WidgetCard
      title="Recent sign-ups"
      description="Times are shown in UTC."
      query={query}
      isEmpty={hasNoSignUps}
      skeleton={<RankedListSkeleton leading="avatar" />}
      empty={emptyContent}
      csv={{ filename: 'recent-sign-ups.csv', rows: toCsv }}
    >
      {(signUps) => <RankedList as="ul" label="Recent sign-ups" items={toItems(signUps)} />}
    </WidgetCard>
  )
}
