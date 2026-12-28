export type Presence = 'online' | 'away' | 'busy' | 'offline'

export type ConversationKind = 'direct' | 'group'

export interface ChatAuthor {
  id: string
  name: string
}

export interface ChatMessage {
  id: string
  author: ChatAuthor
  text: string
  /** ISO 8601, UTC. */
  sentAt: string
}

export interface Conversation {
  id: string
  kind: ConversationKind
  name: string
  /** Role for a person, purpose for a group. */
  subtitle: string
  /** Presence of the other person; groups have none. */
  status?: Presence
  /** Group size, including the signed-in user. */
  memberCount?: number
  isArchived: boolean
  unreadCount: number
  messages: ChatMessage[]
  /** Canned answers the mock service sends back after the user writes. */
  replies: string[]
}
