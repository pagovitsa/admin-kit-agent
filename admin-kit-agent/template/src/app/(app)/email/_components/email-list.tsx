'use client'

import { MailSearch } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { GridList, GridListItem, type Key, type Selection } from 'react-aria-components'

import { EmptyState } from '@/components/ui/empty-state'
import { Tab, TabList, TabPanel, Tabs } from '@/components/ui/tabs'
import { SearchField } from '@/components/ui/text-field'
import { cn } from '@/lib/cn'
import { formatMessageStamp } from '@/lib/format'
import type { EmailMessage } from '@/services/email'

import { StarToggle } from './star-toggle'

type ListFilter = 'all' | 'unread' | 'social' | 'promotions'

const filters: readonly { id: ListFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'social', label: 'Social' },
  { id: 'promotions', label: 'Promotions' },
]

function isListFilter(key: Key): key is ListFilter {
  return filters.some((filter) => filter.id === key)
}

function matchesFilter(message: EmailMessage, filter: ListFilter): boolean {
  switch (filter) {
    case 'all':
      return true
    case 'unread':
      return !message.isRead
    case 'social':
    case 'promotions':
      return message.category === filter
  }
}

function matchesQuery(message: EmailMessage, needle: string): boolean {
  if (needle === '') return true
  return [message.from.name, message.to.name, message.subject, ...message.body].some((text) =>
    text.toLowerCase().includes(needle),
  )
}

function EmailRow({
  message,
  today,
  showRecipient,
  onToggleStar,
}: {
  message: EmailMessage
  today: string
  showRecipient: boolean
  onToggleStar: (id: string, isStarred: boolean) => void
}) {
  const person = showRecipient ? `To: ${message.to.name}` : message.from.name
  const isUnread = !message.isRead

  return (
    <GridListItem
      id={message.id}
      textValue={`${person}, ${message.subject}`}
      className={cn(
        'flex cursor-default items-start gap-2.5 border-b border-line-subtle py-3 ps-3 pe-2 outline-none',
        'transition-colors duration-150 data-hovered:bg-subtle data-selected:bg-muted',
        'data-focus-visible:ring-2 data-focus-visible:ring-brand data-focus-visible:ring-inset',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'mt-1.5 size-2 shrink-0 rounded-full',
          isUnread ? 'bg-brand' : 'bg-transparent',
        )}
      />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span
            className={cn(
              'truncate text-sm leading-5',
              isUnread ? 'font-semibold text-fg' : 'font-medium text-fg-muted',
            )}
          >
            {isUnread ? <span className="sr-only">Unread. </span> : null}
            {person}
          </span>
          <time
            dateTime={message.sentAt}
            className="shrink-0 text-xs leading-4 text-fg-subtle tabular-nums"
          >
            {formatMessageStamp(message.sentAt, today)}
          </time>
        </span>
        <span
          className={cn(
            'mt-0.5 block truncate text-sm leading-5',
            isUnread ? 'font-medium text-fg' : 'text-fg-muted',
          )}
        >
          {message.subject}
        </span>
        <span className="mt-0.5 block truncate text-xs leading-4 text-fg-subtle">
          {message.body.slice(1).join(' ') || message.body[0]}
        </span>
      </span>
      <StarToggle
        subject={message.subject}
        isStarred={message.isStarred}
        onChange={(isStarred) => onToggleStar(message.id, isStarred)}
        className="mt-5"
      />
    </GridListItem>
  )
}

/** Middle pane: search, category tabs and the messages of the open folder. */
export function EmailList({
  folderName,
  messages,
  selectedId,
  today,
  showRecipient,
  toolbar,
  onSelect,
  onToggleStar,
  className,
}: {
  folderName: string
  messages: EmailMessage[]
  selectedId: string | null
  today: string
  /** Sent and Drafts list who the email goes to instead of who wrote it. */
  showRecipient: boolean
  /** Controls shown before the search field (the mobile "Folders" button). */
  toolbar?: ReactNode
  onSelect: (id: string) => void
  onToggleStar: (id: string, isStarred: boolean) => void
  className?: string
}) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<ListFilter>('all')

  const needle = query.trim().toLowerCase()
  const visible = messages.filter(
    (message) => matchesFilter(message, filter) && matchesQuery(message, needle),
  )

  function handleSelectionChange(selection: Selection) {
    if (selection === 'all') return
    const [id] = selection
    if (typeof id === 'string') onSelect(id)
  }

  return (
    <section
      aria-label={`${folderName} messages`}
      className={cn(
        'w-full min-w-0 flex-col border-line lg:w-80 lg:shrink-0 lg:border-e',
        className,
      )}
    >
      <div className="flex items-center gap-2 px-3 pt-3">
        {toolbar}
        <SearchField
          aria-label={`Search ${folderName}`}
          placeholder={`Search ${folderName.toLowerCase()}…`}
          value={query}
          onChange={setQuery}
          className="flex-1"
        />
      </div>
      <Tabs
        selectedKey={filter}
        onSelectionChange={(key) => {
          if (isListFilter(key)) setFilter(key)
        }}
        className="min-h-0 flex-1 gap-0"
      >
        <TabList aria-label="Filter messages" className="mt-2 shrink-0 gap-4 px-3">
          {filters.map((item) => (
            <Tab key={item.id} id={item.id}>
              {item.label}
            </Tab>
          ))}
        </TabList>
        <TabPanel
          id={filter}
          className="min-h-0 scrollbar-thin overflow-y-auto overscroll-contain rounded-none"
        >
          <GridList
            aria-label={`${folderName} messages`}
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={selectedId ? [selectedId] : []}
            onSelectionChange={handleSelectionChange}
            className="flex flex-col outline-none"
            renderEmptyState={() => (
              <EmptyState
                icon={<MailSearch strokeWidth={1.5} />}
                title={needle ? 'No emails match' : `Nothing in ${folderName}`}
                description={
                  needle
                    ? `Nothing matches “${query.trim()}”. Check the spelling or search another folder.`
                    : 'Emails that fit this filter will appear here. Try the All tab or clear the label filter.'
                }
              />
            )}
          >
            {visible.map((message) => (
              <EmailRow
                key={message.id}
                message={message}
                today={today}
                showRecipient={showRecipient}
                onToggleStar={onToggleStar}
              />
            ))}
          </GridList>
        </TabPanel>
      </Tabs>
    </section>
  )
}
