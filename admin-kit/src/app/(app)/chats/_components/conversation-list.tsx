'use client'

import { SearchX, Users } from 'lucide-react'
import { useState } from 'react'
import { GridList, GridListItem, type Key, type Selection } from 'react-aria-components'

import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/ui/empty-state'
import { Tab, TabList, TabPanel, Tabs } from '@/components/ui/tabs'
import { SearchField } from '@/components/ui/text-field'
import { cn } from '@/lib/cn'
import { formatMessageStamp } from '@/lib/format'
import { currentUser, type Conversation } from '@/services/chats'

type ConversationFilter = 'all' | 'unread' | 'group' | 'archive'

const filters: readonly { id: ConversationFilter; label: string; empty: string }[] = [
  { id: 'all', label: 'All', empty: 'There are no active conversations.' },
  { id: 'unread', label: 'Unread', empty: 'You have read everything.' },
  { id: 'group', label: 'Group', empty: 'You are not in any group conversation.' },
  { id: 'archive', label: 'Archive', empty: 'No conversation has been archived.' },
]

function matchesFilter(conversation: Conversation, filter: ConversationFilter): boolean {
  switch (filter) {
    case 'all':
      return !conversation.isArchived
    case 'unread':
      return !conversation.isArchived && conversation.unreadCount > 0
    case 'group':
      return !conversation.isArchived && conversation.kind === 'group'
    case 'archive':
      return conversation.isArchived
  }
}

function isFilter(key: Key): key is ConversationFilter {
  return filters.some((filter) => filter.id === key)
}

function ConversationAvatar({ conversation }: { conversation: Conversation }) {
  if (conversation.kind === 'group') {
    return (
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-icon-muted"
      >
        <Users className="size-5" strokeWidth={1.5} />
      </span>
    )
  }
  return <Avatar name={conversation.name} status={conversation.status} aria-hidden="true" />
}

function ConversationRow({ conversation, today }: { conversation: Conversation; today: string }) {
  const last = conversation.messages.at(-1)
  const preview = last
    ? `${last.author.id === currentUser.id ? 'You: ' : conversation.kind === 'group' ? `${last.author.name}: ` : ''}${last.text}`
    : 'No messages yet'
  const isUnread = conversation.unreadCount > 0

  return (
    <GridListItem
      id={conversation.id}
      textValue={conversation.name}
      className={cn(
        'flex cursor-default items-center gap-3 rounded-lg px-3 py-2.5 outline-none',
        'transition-colors duration-150 data-hovered:bg-subtle data-selected:bg-muted',
        'data-focus-visible:ring-2 data-focus-visible:ring-brand data-focus-visible:ring-inset',
      )}
    >
      <ConversationAvatar conversation={conversation} />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate text-sm leading-5 font-semibold text-fg">
            {conversation.name}
          </span>
          {last ? (
            <time
              dateTime={last.sentAt}
              className="shrink-0 text-xs leading-4 text-fg-subtle tabular-nums"
            >
              {formatMessageStamp(last.sentAt, today)}
            </time>
          ) : null}
        </span>
        <span className="mt-0.5 flex items-center justify-between gap-2">
          <span
            className={cn(
              'truncate text-sm leading-5',
              isUnread ? 'font-medium text-fg' : 'text-fg-subtle',
            )}
          >
            {preview}
          </span>
          {isUnread ? (
            <Badge tone="brand" className="tabular-nums">
              {conversation.unreadCount}
              <span className="sr-only"> unread</span>
            </Badge>
          ) : null}
        </span>
      </span>
    </GridListItem>
  )
}

/** Left pane: search, filter tabs and the selectable list of conversations. */
export function ConversationList({
  conversations,
  selectedId,
  today,
  onSelect,
  className,
}: {
  conversations: Conversation[]
  selectedId: string | null
  today: string
  onSelect: (id: string) => void
  className?: string
}) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<ConversationFilter>('all')

  const needle = query.trim().toLowerCase()
  const visible = conversations.filter(
    (conversation) =>
      matchesFilter(conversation, filter) &&
      (needle === '' ||
        conversation.name.toLowerCase().includes(needle) ||
        conversation.messages.some((message) => message.text.toLowerCase().includes(needle))),
  )
  const activeFilter = filters.find((item) => item.id === filter)

  function handleSelectionChange(selection: Selection) {
    if (selection === 'all') return
    const [id] = selection
    if (typeof id === 'string') onSelect(id)
  }

  return (
    <section
      aria-label="Conversations"
      className={cn(
        'w-full min-w-0 flex-col border-line lg:w-88 lg:shrink-0 lg:border-e',
        className,
      )}
    >
      <div className="px-4 pt-4">
        <SearchField
          aria-label="Search conversations"
          placeholder="Search conversations…"
          value={query}
          onChange={setQuery}
        />
      </div>
      <Tabs
        selectedKey={filter}
        onSelectionChange={(key) => {
          if (isFilter(key)) setFilter(key)
        }}
        className="min-h-0 flex-1 gap-0"
      >
        <TabList aria-label="Filter conversations" className="mt-2 shrink-0 px-4">
          {filters.map((item) => (
            <Tab key={item.id} id={item.id}>
              {item.label}
            </Tab>
          ))}
        </TabList>
        <TabPanel
          id={filter}
          className="min-h-0 scrollbar-thin overflow-y-auto overscroll-contain rounded-none p-2"
        >
          <GridList
            aria-label={`${activeFilter?.label ?? 'All'} conversations`}
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={selectedId ? [selectedId] : []}
            onSelectionChange={handleSelectionChange}
            className="flex flex-col gap-0.5 outline-none"
            renderEmptyState={() => (
              <EmptyState
                icon={<SearchX strokeWidth={1.5} />}
                title={needle ? 'No conversations match' : 'Nothing here'}
                description={
                  needle
                    ? `Nothing matches “${query.trim()}”. Check the spelling or try another filter.`
                    : activeFilter?.empty
                }
              />
            )}
          >
            {visible.map((conversation) => (
              <ConversationRow key={conversation.id} conversation={conversation} today={today} />
            ))}
          </GridList>
        </TabPanel>
      </Tabs>
    </section>
  )
}
