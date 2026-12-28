'use client'

import { useQuery } from '@tanstack/react-query'
import { Bot } from 'lucide-react'

import { Badge, BadgeDot, type BadgeTone } from '@/components/ui/badge'
import type { CsvRows } from '@/components/widgets/download-csv'
import { RankedList, RankedListChip, RankedListSkeleton } from '@/components/widgets/ranked-list'
import { WidgetCard } from '@/components/widgets/widget-card'
import { formatNumber } from '@/lib/format'
import type { Agent, AgentStatus, Simulation } from '@/services/ai'
import { agentsQueryOptions } from '@/services/ai/queries'

const statuses: Record<AgentStatus, { label: string; tone: BadgeTone }> = {
  active: { label: 'Active', tone: 'success' },
  idle: { label: 'Idle', tone: 'neutral' },
  paused: { label: 'Paused', tone: 'warning' },
  failing: { label: 'Failing', tone: 'danger' },
}

const emptyContent = {
  icon: <Bot strokeWidth={1.5} />,
  title: 'No agents yet',
  description: 'Create your first agent to see its status and how often it runs.',
}

function hasNoAgents(agents: Agent[]): boolean {
  return agents.length === 0
}

function toCsv(agents: Agent[]): CsvRows {
  return [
    ['Agent', 'Purpose', 'Status', 'Runs (24h)'],
    ...agents.map((agent) => [agent.name, agent.purpose, statuses[agent.status].label, agent.runs]),
  ]
}

function toItems(agents: Agent[]) {
  return agents.map((agent, index) => ({
    id: agent.id,
    leading: (
      <RankedListChip index={index}>
        <Bot strokeWidth={1.5} />
      </RankedListChip>
    ),
    label: agent.name,
    caption: `${agent.purpose} · ${formatNumber(agent.runs)} runs today`,
    trailing: (
      <Badge tone={statuses[agent.status].tone}>
        <BadgeDot />
        {statuses[agent.status].label}
      </Badge>
    ),
  }))
}

/** Every agent with what it does, its runs in the last 24 hours and its status. */
export function AgentList({ simulate }: { simulate?: Simulation }) {
  const query = useQuery(agentsQueryOptions({ simulate }))

  return (
    <WidgetCard
      title="Agents"
      query={query}
      isEmpty={hasNoAgents}
      skeleton={<RankedListSkeleton />}
      empty={emptyContent}
      csv={{ filename: 'agents.csv', rows: toCsv }}
    >
      {(agents) => <RankedList as="ul" label="Agents" items={toItems(agents)} />}
    </WidgetCard>
  )
}
