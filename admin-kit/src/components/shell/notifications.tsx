'use client'

import {
  Bell,
  BellOff,
  CreditCard,
  MessageSquare,
  PackageCheck,
  ShieldAlert,
  UserPlus,
  type LucideIcon,
} from 'lucide-react'
import { useId, useState } from 'react'
import { Heading } from 'react-aria-components'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button, IconButton } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { Popover, PopoverDialog, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/cn'

import { headerControlStyles } from './header-control'

interface Notification {
  id: string
  /** Day heading the item is listed under. */
  day: string
  title: string
  body: string
  /** Already formatted, so server and client render the same text. */
  time: string
  icon: LucideIcon
  unread: boolean
}

/** Sample data; replace with a query once there is a notifications API. */
const sampleNotifications: Notification[] = [
  {
    id: 'order-4821',
    day: 'Today',
    title: 'Order #4821 was delivered',
    body: 'The courier confirmed delivery to the customer.',
    time: '5 min ago',
    icon: PackageCheck,
    unread: true,
  },
  {
    id: 'member-priya',
    day: 'Today',
    title: 'Priya Raman joined the workspace',
    body: 'She was invited as an editor and can now see every project.',
    time: '1 hr ago',
    icon: UserPlus,
    unread: true,
  },
  {
    id: 'comment-q3',
    day: 'Today',
    title: 'New comment on “Q3 revenue report”',
    body: 'Daniel asked for the refund numbers to be split by region.',
    time: '3 hr ago',
    icon: MessageSquare,
    unread: false,
  },
  {
    id: 'invoice-march',
    day: 'Yesterday',
    title: 'Invoice for March was paid',
    body: 'The payment was charged to the card ending in 4242.',
    time: 'Yesterday, 4:12 PM',
    icon: CreditCard,
    unread: true,
  },
  {
    id: 'signin-berlin',
    day: 'Yesterday',
    title: 'New sign-in from Berlin',
    body: 'If this was not you, change your password and review your sessions.',
    time: 'Yesterday, 9:30 AM',
    icon: ShieldAlert,
    unread: false,
  },
]

function groupByDay(items: Notification[]): { day: string; items: Notification[] }[] {
  const groups = new Map<string, Notification[]>()
  for (const item of items) {
    const group = groups.get(item.day)
    if (group) group.push(item)
    else groups.set(item.day, [item])
  }
  return Array.from(groups, ([day, dayItems]) => ({ day, items: dayItems }))
}

function NotificationRow({ item }: { item: Notification }) {
  return (
    <li className="flex gap-3.5 rounded-lg px-3 py-3">
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-muted text-icon-muted"
      >
        <item.icon strokeWidth={1.5} className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-5 font-medium wrap-anywhere text-fg">{item.title}</p>
        <p className="mt-0.5 text-sm leading-5 wrap-anywhere text-fg-subtle">{item.body}</p>
        <p className="mt-1 text-xs leading-4 text-fg-subtle">{item.time}</p>
      </div>
      {item.unread ? (
        <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand">
          <span className="sr-only">Unread</span>
        </span>
      ) : null}
    </li>
  )
}

/** Bell button with an unread dot and a popover that lists notifications by day. */
export function Notifications() {
  const [items, setItems] = useState(sampleNotifications)
  const baseId = useId()
  const unreadCount = items.filter((item) => item.unread).length
  const groups = groupByDay(items)

  function markAllAsRead() {
    setItems((current) => current.map((item) => ({ ...item, unread: false })))
    toast.success('All notifications marked as read')
  }

  function clearAll() {
    const previous = items
    setItems([])
    toast('Notifications cleared', {
      action: { label: 'Undo', onClick: () => setItems(previous) },
    })
  }

  return (
    <PopoverTrigger>
      <IconButton
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        variant="secondary"
        size="lg"
        className={cn(headerControlStyles, 'relative')}
      >
        <Bell strokeWidth={1.5} />
        {unreadCount > 0 ? (
          <span className="absolute top-2 right-2.5 size-2 rounded-full bg-brand ring-2 ring-panel" />
        ) : null}
      </IconButton>
      <Popover
        variant="panel"
        placement="bottom end"
        className="w-[min(22rem,calc(100vw-1rem))] overflow-hidden"
      >
        <PopoverDialog>
          <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-4">
            <Heading
              slot="title"
              level={2}
              className="text-base leading-6 font-semibold tracking-[-0.2px] text-fg"
            >
              Notifications
            </Heading>
            {unreadCount > 0 ? (
              <Badge tone="brand" className="tabular-nums">
                {unreadCount} new
              </Badge>
            ) : null}
          </div>

          {items.length === 0 ? (
            <div className="border-t border-line-overlay">
              <EmptyState
                icon={<BellOff strokeWidth={1.5} />}
                title="You’re all caught up"
                description="New activity from your workspace shows up here."
                action={
                  <Button
                    variant="secondary"
                    size="sm"
                    onPress={() => setItems(sampleNotifications)}
                  >
                    Load sample notifications
                  </Button>
                }
              />
            </div>
          ) : (
            <>
              <ScrollArea
                aria-label="Notification list"
                maxHeight={360}
                className="rounded-none ring-inset"
              >
                {groups.map((group, index) => {
                  const headingId = `${baseId}-day-${index}`
                  return (
                    <section key={group.day} aria-labelledby={headingId}>
                      <h3
                        id={headingId}
                        className="border-y border-line-overlay bg-subtle px-5 py-2 text-xs leading-4 font-medium text-fg-subtle"
                      >
                        {group.day}
                      </h3>
                      <ul className="p-2">
                        {group.items.map((item) => (
                          <NotificationRow key={item.id} item={item} />
                        ))}
                      </ul>
                    </section>
                  )
                })}
              </ScrollArea>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-overlay px-5 py-3">
                <Button
                  variant="ghost"
                  size="sm"
                  className="-ml-3"
                  isDisabled={unreadCount === 0}
                  onPress={markAllAsRead}
                >
                  Mark all as read
                </Button>
                <Button variant="secondary" size="sm" onPress={clearAll}>
                  Clear all
                </Button>
              </div>
            </>
          )}
        </PopoverDialog>
      </Popover>
    </PopoverTrigger>
  )
}
