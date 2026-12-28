'use client'

import { MessagesSquare } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useOptimistic, useRef, useState, useTransition } from 'react'

import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { cn } from '@/lib/cn'
import { currentUser, type ChatMessage, type Conversation } from '@/services/chats'

import { ChatThread } from './chat-thread'
import { ConversationList } from './conversation-list'

const REPLY_DELAY_MS = 1400

const noMessages: ChatMessage[] = []

/**
 * Two-pane chat: conversation list and thread in one card that fills the viewport height.
 * Below `lg` one pane shows at a time. The open conversation lives in the URL (`?c=<id>`).
 */
export function ChatsWorkspace({
  conversations,
  selectedId,
  today,
}: {
  conversations: Conversation[]
  selectedId: string | null
  /** The current day as YYYY-MM-DD (UTC), from the server so both renders agree. */
  today: string
}) {
  const router = useRouter()
  const [, startTransition] = useTransition()
  const [activeId, setActiveId] = useOptimistic(selectedId)
  const [sentMessages, setSentMessages] = useState<Record<string, ChatMessage[]>>({})
  const [readIds, setReadIds] = useState<readonly string[]>([])
  const [announcement, setAnnouncement] = useState('')
  const replyTimers = useRef(new Set<ReturnType<typeof setTimeout>>())

  useEffect(() => {
    const timers = replyTimers.current
    return () => {
      for (const timer of timers) clearTimeout(timer)
      timers.clear()
    }
  }, [])

  const threads = conversations.map((conversation) => {
    const extra = sentMessages[conversation.id] ?? noMessages
    const isRead = conversation.id === activeId || readIds.includes(conversation.id)
    return {
      ...conversation,
      messages: extra.length > 0 ? [...conversation.messages, ...extra] : conversation.messages,
      unreadCount: isRead ? 0 : conversation.unreadCount,
    }
  })
  const active = threads.find((conversation) => conversation.id === activeId) ?? null

  function selectConversation(id: string | null) {
    if (id) setReadIds((ids) => (ids.includes(id) ? ids : [...ids, id]))
    startTransition(() => {
      setActiveId(id)
      router.push(id ? `/chats?c=${encodeURIComponent(id)}` : '/chats', { scroll: false })
    })
  }

  function appendMessage(conversationId: string, message: ChatMessage) {
    setSentMessages((current) => ({
      ...current,
      [conversationId]: [...(current[conversationId] ?? noMessages), message],
    }))
  }

  function sendMessage(conversation: Conversation, text: string) {
    appendMessage(conversation.id, {
      id: crypto.randomUUID(),
      author: currentUser,
      text,
      sentAt: new Date().toISOString(),
    })

    const replyText = conversation.replies[0]
    const replyAuthor = conversation.messages.find(
      (message) => message.author.id !== currentUser.id,
    )?.author
    if (!replyText || !replyAuthor) return

    const timer = setTimeout(() => {
      replyTimers.current.delete(timer)
      appendMessage(conversation.id, {
        id: crypto.randomUUID(),
        author: replyAuthor,
        text: replyText,
        sentAt: new Date().toISOString(),
      })
      setAnnouncement(`${replyAuthor.name} says: ${replyText}`)
    }, REPLY_DELAY_MS)
    replyTimers.current.add(timer)
  }

  return (
    <Card padding="none" className="flex h-[calc(100dvh-13rem)] min-h-[32rem]">
      <ConversationList
        conversations={threads}
        selectedId={activeId}
        today={today}
        onSelect={selectConversation}
        className={cn('lg:flex', active ? 'hidden' : 'flex')}
      />
      {active ? (
        <ChatThread
          key={active.id}
          conversation={active}
          today={today}
          onBack={() => selectConversation(null)}
          onSend={(text) => sendMessage(active, text)}
        />
      ) : (
        <div className="hidden min-w-0 flex-1 items-center justify-center lg:flex">
          <EmptyState
            icon={<MessagesSquare strokeWidth={1.5} />}
            title="No conversation selected"
            titleAs="h2"
            description="Choose a conversation from the list to read it and reply."
          />
        </div>
      )}
      <div role="status" aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </Card>
  )
}
