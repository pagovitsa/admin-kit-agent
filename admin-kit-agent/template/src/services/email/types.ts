export type EmailFolderId = 'inbox' | 'sent' | 'drafts' | 'spam' | 'trash'

export type EmailCategory = 'primary' | 'social' | 'promotions'

export type EmailLabelId = 'customers' | 'billing' | 'product' | 'team'

export interface EmailFolder {
  id: EmailFolderId
  name: string
  /** Which number the rail shows next to the folder. */
  count: 'unread' | 'total' | 'none'
}

export interface EmailLabel {
  id: EmailLabelId
  name: string
}

export interface EmailContact {
  name: string
  email: string
}

export interface EmailMessage {
  id: string
  folder: EmailFolderId
  category: EmailCategory
  from: EmailContact
  to: EmailContact
  subject: string
  /** One entry per paragraph. */
  body: string[]
  /** ISO 8601, UTC. */
  sentAt: string
  isRead: boolean
  isStarred: boolean
  labels: EmailLabelId[]
}

export interface EmailDraft {
  to: string
  subject: string
  body: string
}
