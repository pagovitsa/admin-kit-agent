import { calendarDay } from '@/lib/format'

import * as data from './data'
import type { ChatMessage, Conversation } from './types'

export * from './types'
export { currentUser } from './data'

/** Mock chat service. Reads resolve at once; sent messages live in the page's state only. */

export async function getConversations(): Promise<Conversation[]> {
  return data.conversations
}

export interface MessageDay {
  /** YYYY-MM-DD in the app time zone. */
  day: string
  messages: ChatMessage[]
}

/**
 * Splits a thread (oldest first) into calendar days. The day of a message is decided in the app
 * time zone of the locale config, the same zone that decides "today", never by cutting the
 * timestamp's text.
 */
export function groupMessagesByDay(messages: readonly ChatMessage[]): MessageDay[] {
  const days: MessageDay[] = []
  for (const message of messages) {
    const day = calendarDay(message.sentAt)
    const current = days.at(-1)
    if (current?.day === day) current.messages.push(message)
    else days.push({ day, messages: [message] })
  }
  return days
}
