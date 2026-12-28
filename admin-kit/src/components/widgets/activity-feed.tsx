'use client'

import type { UseQueryResult } from '@tanstack/react-query'
import {
  BellRing,
  CreditCard,
  History,
  MessageSquare,
  PencilLine,
  Plus,
  Rocket,
  UserPlus,
  type LucideIcon,
} from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'
import { formatDateTime } from '@/lib/format'
import type { ActivityEvent, ActivityKind } from '@/services/widget-types'

import { WidgetCard } from './widget-card'

const kinds: Record<ActivityKind, { icon: LucideIcon; tone: string }> = {
  created: { icon: Plus, tone: 'bg-tone-brand-bg text-tone-brand-fg' },
  updated: { icon: PencilLine, tone: 'bg-tone-info-bg text-tone-info-fg' },
  payment: { icon: CreditCard, tone: 'bg-tone-success-bg text-tone-success-fg' },
  message: { icon: MessageSquare, tone: 'bg-tone-violet-bg text-tone-violet-fg' },
  alert: { icon: BellRing, tone: 'bg-tone-warning-bg text-tone-warning-fg' },
  member: { icon: UserPlus, tone: 'bg-tone-orange-bg text-tone-orange-fg' },
  launch: { icon: Rocket, tone: 'bg-tone-neutral-bg text-tone-neutral-fg' },
}

const rowStyles = 'flex gap-3'

export interface ActivityFeedProps {
  /** Newest first. */
  events: ReadonlyArray<ActivityEvent>
  /** Names the list, e.g. "Recent activities". */
  label: string
  className?: string
}

/** Timeline of who did what and when: icon chip by kind, actor and summary, timestamp (UTC). */
export function ActivityFeed({ events, label, className }: ActivityFeedProps) {
  return (
    <ol aria-label={label} className={cn('flex flex-col gap-4', className)}>
      {events.map((event) => {
        const { icon: Icon, tone } = kinds[event.kind]
        return (
          <li key={event.id} className={rowStyles}>
            <span
              aria-hidden="true"
              className={cn('flex size-8 shrink-0 items-center justify-center rounded-lg', tone)}
            >
              <Icon className="size-4" strokeWidth={1.5} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm leading-5 wrap-anywhere text-fg-muted">
                <span className="font-medium text-fg">{event.actor}</span> {event.summary}
              </p>
              <time dateTime={event.at} className="text-xs leading-4 text-fg-subtle tabular-nums">
                {formatDateTime(event.at)}
              </time>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

/** Placeholder rows with the same boxes as ActivityFeed. */
export function ActivityFeedSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <ul aria-hidden="true" className="flex flex-col gap-4">
      {Array.from({ length: rows }, (_, index) => (
        <li key={index} className={rowStyles}>
          <Skeleton className="size-8 shrink-0 rounded-lg" />
          <div className="flex min-w-0 flex-1 flex-col gap-2 py-1">
            <Skeleton className="w-4/5" />
            <Skeleton className="w-24" />
          </div>
        </li>
      ))}
    </ul>
  )
}

function hasNoEvents(events: ActivityEvent[]): boolean {
  return events.length === 0
}

function toCsv(events: ActivityEvent[]) {
  return [
    ['When (UTC)', 'Who', 'What'],
    ...events.map((event) => [event.at, event.actor, event.summary]),
  ]
}

const emptyContent = {
  icon: <History strokeWidth={1.5} />,
  title: 'No activity yet',
  description: 'Changes made by your team and your integrations are listed here as they happen.',
}

export interface ActivityCardProps {
  query: UseQueryResult<ActivityEvent[]>
  /** Defaults to "Recent activities". */
  title?: string
  /** File name for the CSV export, e.g. "crm-activity.csv". */
  filename: string
  /** Events shown before "View all" is pressed. */
  initialCount?: number
  className?: string
}

/** "Recent activities" card: the latest events, with a "View all" toggle when there are more. */
export function ActivityCard({
  query,
  title = 'Recent activities',
  filename,
  initialCount = 5,
  className,
}: ActivityCardProps) {
  const [expanded, setExpanded] = useState(false)

  return (
    <WidgetCard
      title={title}
      query={query}
      isEmpty={hasNoEvents}
      skeleton={<ActivityFeedSkeleton rows={initialCount} />}
      empty={emptyContent}
      csv={{ filename, rows: toCsv }}
      className={className}
    >
      {(events) => (
        <>
          <ActivityFeed label={title} events={expanded ? events : events.slice(0, initialCount)} />
          {events.length > initialCount ? (
            <Button
              variant="secondary"
              size="sm"
              className="mt-5 self-start"
              aria-expanded={expanded}
              onPress={() => setExpanded((value) => !value)}
            >
              {expanded ? 'Show fewer' : `View all ${events.length}`}
            </Button>
          ) : null}
        </>
      )}
    </WidgetCard>
  )
}
