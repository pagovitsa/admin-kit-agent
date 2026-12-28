'use client'

import {
  CalendarDays,
  ChartSpline,
  CloudUpload,
  CreditCard,
  FileSpreadsheet,
  Headset,
  Mail,
  MessagesSquare,
  Webhook,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

import { Badge, BadgeDot } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'

const CONNECT_DELAY_MS = 900

interface ConnectedApp {
  id: string
  name: string
  description: string
  icon: LucideIcon
  /** Token classes for the icon chip. */
  chip: string
  /** Label of the optional setting that only applies while connected. */
  option?: string
  connected: boolean
  optionEnabled: boolean
}

const initialApps: ConnectedApp[] = [
  {
    id: 'calendar',
    name: 'Calendar sync',
    description: 'Show deliveries and team time off next to your own meetings.',
    icon: CalendarDays,
    chip: 'bg-tone-info-bg text-tone-info-fg',
    option: 'Two-way sync',
    connected: true,
    optionEnabled: true,
  },
  {
    id: 'chat',
    name: 'Team chat',
    description: 'Post order alerts and daily summaries to a channel you choose.',
    icon: MessagesSquare,
    chip: 'bg-tone-violet-bg text-tone-violet-fg',
    option: 'Daily summary',
    connected: true,
    optionEnabled: false,
  },
  {
    id: 'storage',
    name: 'Cloud storage',
    description: 'Back up exports and attachments to your own storage bucket.',
    icon: CloudUpload,
    chip: 'bg-tone-brand-bg text-tone-brand-fg',
    option: 'Nightly backup',
    connected: false,
    optionEnabled: false,
  },
  {
    id: 'payments',
    name: 'Payments gateway',
    description: 'Match payouts to orders and flag refunds as they happen.',
    icon: CreditCard,
    chip: 'bg-tone-success-bg text-tone-success-fg',
    connected: true,
    optionEnabled: false,
  },
  {
    id: 'email',
    name: 'Email marketing',
    description: 'Send customer segments to your newsletter tool automatically.',
    icon: Mail,
    chip: 'bg-tone-orange-bg text-tone-orange-fg',
    option: 'Sync new customers',
    connected: false,
    optionEnabled: false,
  },
  {
    id: 'helpdesk',
    name: 'Help desk',
    description: 'See open support tickets on each customer and order.',
    icon: Headset,
    chip: 'bg-tone-warning-bg text-tone-warning-fg',
    connected: false,
    optionEnabled: false,
  },
  {
    id: 'sheets',
    name: 'Spreadsheet export',
    description: 'Keep a live sheet of orders for finance, refreshed every hour.',
    icon: FileSpreadsheet,
    chip: 'bg-tone-success-bg text-tone-success-fg',
    option: 'Hourly refresh',
    connected: false,
    optionEnabled: false,
  },
  {
    id: 'analytics',
    name: 'Web analytics',
    description: 'Tie storefront visits to the orders they turn into.',
    icon: ChartSpline,
    chip: 'bg-tone-info-bg text-tone-info-fg',
    connected: true,
    optionEnabled: false,
  },
  {
    id: 'webhooks',
    name: 'Webhooks',
    description: 'Send events to any URL when orders, stock or customers change.',
    icon: Webhook,
    chip: 'bg-tone-neutral-bg text-tone-neutral-fg',
    option: 'Retry failed deliveries',
    connected: false,
    optionEnabled: false,
  },
]

interface AppCardProps {
  app: ConnectedApp
  isPending: boolean
  onConnect: (app: ConnectedApp) => void
  onDisconnect: (app: ConnectedApp) => void
  onOptionChange: (id: string, enabled: boolean) => void
}

function AppCard({ app, isPending, onConnect, onDisconnect, onOptionChange }: AppCardProps) {
  const Icon = app.icon
  return (
    <Card className="flex min-w-0 flex-col">
      <div className="flex items-start justify-between gap-3">
        <span
          aria-hidden="true"
          className={`flex size-11 shrink-0 items-center justify-center rounded-lg ${app.chip}`}
        >
          <Icon strokeWidth={1.5} className="size-5" />
        </span>
        <Badge tone={app.connected ? 'success' : 'neutral'}>
          <BadgeDot />
          {app.connected ? 'Connected' : 'Not connected'}
        </Badge>
      </div>
      <h2 className="mt-4 text-base leading-6 font-semibold tracking-[-0.2px] text-fg">
        {app.name}
      </h2>
      <p className="mt-1 flex-1 text-sm leading-5 text-pretty text-fg-subtle">{app.description}</p>
      <div className="mt-5 flex min-h-9 flex-wrap items-center justify-between gap-3 border-t border-line-subtle pt-4">
        {app.option ? (
          <Switch
            size="sm"
            isSelected={app.connected && app.optionEnabled}
            isDisabled={!app.connected || isPending}
            onChange={(enabled) => onOptionChange(app.id, enabled)}
          >
            {app.option}
          </Switch>
        ) : (
          <span className="text-xs leading-4 text-fg-subtle">No extra settings</span>
        )}
        <Button
          variant="secondary"
          size="sm"
          isPending={isPending}
          aria-label={app.connected ? `Disconnect ${app.name}` : `Connect ${app.name}`}
          onPress={() => (app.connected ? onDisconnect(app) : onConnect(app))}
        >
          {app.connected ? 'Disconnect' : isPending ? 'Connecting…' : 'Connect'}
        </Button>
      </div>
    </Card>
  )
}

/** Grid of integrations. Connecting takes a moment; disconnecting is instant and can be undone from the toast. */
export function AppsGrid() {
  const [apps, setApps] = useState(initialApps)
  const [pendingIds, setPendingIds] = useState<string[]>([])
  const timers = useRef(new Set<number>())

  useEffect(() => {
    const active = timers.current
    return () => active.forEach((timer) => window.clearTimeout(timer))
  }, [])

  function update(id: string, patch: Partial<Pick<ConnectedApp, 'connected' | 'optionEnabled'>>) {
    setApps((current) => current.map((app) => (app.id === id ? { ...app, ...patch } : app)))
  }

  function connect(app: ConnectedApp) {
    setPendingIds((current) => [...current, app.id])
    const timer = window.setTimeout(() => {
      timers.current.delete(timer)
      setPendingIds((current) => current.filter((id) => id !== app.id))
      update(app.id, { connected: true })
      toast.success(`${app.name} connected.`)
    }, CONNECT_DELAY_MS)
    timers.current.add(timer)
  }

  function disconnect(app: ConnectedApp) {
    update(app.id, { connected: false })
    toast(`${app.name} disconnected.`, {
      action: { label: 'Undo', onClick: () => update(app.id, { connected: true }) },
    })
  }

  const connectedCount = apps.filter((app) => app.connected).length

  return (
    <div className="space-y-5">
      <p className="px-1 text-sm leading-5 text-fg-subtle">
        <span className="font-medium text-fg tabular-nums">{connectedCount}</span> of{' '}
        <span className="tabular-nums">{apps.length}</span> apps connected
      </p>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {apps.map((app) => (
          <AppCard
            key={app.id}
            app={app}
            isPending={pendingIds.includes(app.id)}
            onConnect={connect}
            onDisconnect={disconnect}
            onOptionChange={(id, enabled) => update(id, { optionEnabled: enabled })}
          />
        ))}
      </div>
    </div>
  )
}
