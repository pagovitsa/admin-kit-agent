'use client'

import { useQuery } from '@tanstack/react-query'
import { CalendarClock, ListChecks, Phone, Users, type LucideIcon } from 'lucide-react'

import { Badge, type BadgeTone } from '@/components/ui/badge'
import type { CsvRows } from '@/components/widgets/download-csv'
import { RankedList, RankedListChip, RankedListSkeleton } from '@/components/widgets/ranked-list'
import { WidgetCard } from '@/components/widgets/widget-card'
import { formatDate, formatTime } from '@/lib/format'
import type { AgendaItem, AgendaKind, Simulation } from '@/services/crm'
import { agendaQueryOptions } from '@/services/crm/queries'

const kinds: Record<
  AgendaKind,
  { label: string; icon: LucideIcon; tone: BadgeTone; chip: string }
> = {
  meeting: {
    label: 'Meeting',
    icon: Users,
    tone: 'brand',
    chip: 'bg-tone-brand-bg text-tone-brand-fg',
  },
  call: {
    label: 'Call',
    icon: Phone,
    tone: 'success',
    chip: 'bg-tone-success-bg text-tone-success-fg',
  },
  task: {
    label: 'Task',
    icon: ListChecks,
    tone: 'orange',
    chip: 'bg-tone-orange-bg text-tone-orange-fg',
  },
}

const emptyContent = {
  icon: <CalendarClock strokeWidth={1.5} />,
  title: 'Nothing scheduled',
  description: 'Meetings, calls and tasks you plan with a contact are listed here in order.',
}

function hasNoItems(items: AgendaItem[]): boolean {
  return items.length === 0
}

function toCsv(items: AgendaItem[]): CsvRows {
  return [
    ['Type', 'Title', 'Contact', 'Starts (UTC)', 'Ends (UTC)'],
    ...items.map((item) => [
      kinds[item.kind].label,
      item.title,
      item.contact,
      item.startsAt,
      item.endsAt,
    ]),
  ]
}

function toRows(items: AgendaItem[]) {
  return items.map((item) => {
    const { label, icon: Icon, tone, chip } = kinds[item.kind]
    return {
      id: item.id,
      leading: (
        <RankedListChip className={chip}>
          <Icon strokeWidth={1.5} />
        </RankedListChip>
      ),
      label: `${item.title} · ${item.contact}`,
      caption: `${formatDate(item.startsAt)}, ${formatTime(item.startsAt)} – ${formatTime(item.endsAt)}`,
      trailing: <Badge tone={tone}>{label}</Badge>,
    }
  })
}

/** The next meetings, calls and tasks, each with its time slot. */
export function UpcomingAgenda({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(agendaQueryOptions({ simulate }))

  return (
    <WidgetCard
      title="Upcoming tasks and meetings"
      description="Times are shown in UTC."
      query={query}
      isEmpty={hasNoItems}
      skeleton={<RankedListSkeleton />}
      empty={emptyContent}
      csv={{ filename: 'agenda.csv', rows: toCsv }}
    >
      {(items) => <RankedList as="ul" label="Upcoming tasks and meetings" items={toRows(items)} />}
    </WidgetCard>
  )
}
