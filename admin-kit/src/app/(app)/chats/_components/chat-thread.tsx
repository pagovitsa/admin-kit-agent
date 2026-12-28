'use client'

import { ArrowLeft, SendHorizontal, Users } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'

import { Avatar } from '@/components/ui/avatar'
import { Button, IconButton } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { TextArea, TextAreaField } from '@/components/ui/text-field'
import { cn } from '@/lib/cn'
import { formatDate, formatTime, relativeDayLabel } from '@/lib/format'
import {
  currentUser,
  groupMessagesByDay,
  type ChatMessage,
  type Conversation,
  type Presence,
} from '@/services/chats'

const presenceLabels: Record<Presence, string> = {
  online: 'Online',
  away: 'Away',
  busy: 'Do not disturb',
  offline: 'Offline',
}

function MessageBubble({ message, showAuthor }: { message: ChatMessage; showAuthor: boolean }) {
  const isOwn = message.author.id === currentUser.id

  return (
    <li
      className={cn(
        'flex max-w-[85%] flex-col gap-1 sm:max-w-[70%]',
        isOwn ? 'items-end self-end' : 'items-start',
      )}
    >
      <span className={cn('text-xs leading-4 font-medium text-fg-muted', !showAuthor && 'sr-only')}>
        {message.author.name}
      </span>
      <p
        className={cn(
          'rounded-xl px-3.5 py-2 text-sm leading-5 wrap-anywhere whitespace-pre-wrap',
          isOwn ? 'rounded-ee-sm bg-brand text-on-brand' : 'rounded-es-sm bg-muted text-fg',
        )}
      >
        {message.text}
      </p>
      <time dateTime={message.sentAt} className="text-xs leading-4 text-fg-subtle tabular-nums">
        {formatTime(message.sentAt)}
      </time>
    </li>
  )
}

function MessageComposer({
  recipient,
  onSend,
}: {
  recipient: string
  onSend: (text: string) => void
}) {
  const [draft, setDraft] = useState('')
  const canSend = draft.trim() !== ''

  function send() {
    if (!canSend) return
    onSend(draft.trim())
    setDraft('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    send()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    send()
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex shrink-0 items-end gap-2 border-t border-line p-3 sm:p-4"
    >
      <TextAreaField
        aria-label={`Message ${recipient}`}
        value={draft}
        onChange={setDraft}
        className="flex-1"
      >
        <TextArea
          rows={1}
          placeholder="Write a message…"
          enterKeyHint="send"
          onKeyDown={handleKeyDown}
          className="max-h-32 min-h-10 resize-none py-2.25"
        />
      </TextAreaField>
      <Button type="submit" size="lg" isDisabled={!canSend}>
        <SendHorizontal aria-hidden="true" strokeWidth={1.5} />
        <span className="max-sm:sr-only">Send</span>
      </Button>
    </form>
  )
}

/** Right pane: who you are talking to, the messages grouped by day, and the composer. */
export function ChatThread({
  conversation,
  today,
  onBack,
  onSend,
}: {
  conversation: Conversation
  today: string
  onBack: () => void
  onSend: (text: string) => void
}) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const messageCount = conversation.messages.length
  const isGroup = conversation.kind === 'group'

  useEffect(() => {
    const viewport = viewportRef.current
    if (viewport) viewport.scrollTop = viewport.scrollHeight
  }, [messageCount])

  return (
    <section
      aria-label={`Conversation with ${conversation.name}`}
      className="flex min-w-0 flex-1 flex-col"
    >
      <header className="flex shrink-0 items-center gap-3 border-b border-line px-3 py-3 sm:px-5">
        <IconButton
          aria-label="Back to conversations"
          size="md"
          className="lg:hidden"
          onPress={onBack}
        >
          <ArrowLeft strokeWidth={1.5} />
        </IconButton>
        {isGroup ? (
          <span
            aria-hidden="true"
            className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-icon-muted"
          >
            <Users className="size-5" strokeWidth={1.5} />
          </span>
        ) : (
          <Avatar name={conversation.name} status={conversation.status} aria-hidden="true" />
        )}
        <div className="min-w-0">
          <h2 className="truncate text-base leading-6 font-semibold tracking-[-0.2px] text-fg">
            {conversation.name}
          </h2>
          <p className="truncate text-xs leading-4 text-fg-subtle">
            {isGroup
              ? `${conversation.memberCount ?? 0} members · ${conversation.subtitle}`
              : `${conversation.status ? presenceLabels[conversation.status] : 'Offline'} · ${conversation.subtitle}`}
          </p>
        </div>
      </header>

      <ScrollArea
        ref={viewportRef}
        aria-label={`Messages with ${conversation.name}`}
        className="flex-1 rounded-none px-3 py-4 sm:px-5"
      >
        {groupMessagesByDay(conversation.messages).map((group) => (
          <section key={group.day} aria-labelledby={`day-${group.day}`} className="not-first:mt-5">
            <h3
              id={`day-${group.day}`}
              className="mb-3 text-center text-xs leading-4 font-medium text-fg-subtle"
            >
              {relativeDayLabel(group.day, today) ?? formatDate(group.day, { dateStyle: 'long' })}
            </h3>
            <ol className="flex flex-col gap-3">
              {group.messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  showAuthor={isGroup && message.author.id !== currentUser.id}
                />
              ))}
            </ol>
          </section>
        ))}
      </ScrollArea>

      <MessageComposer recipient={conversation.name} onSend={onSend} />
    </section>
  )
}
