import { delay } from '@/lib/delay'

import * as data from './data'
import type { EmailDraft, EmailFolder, EmailFolderId, EmailLabel, EmailMessage } from './types'

export * from './types'
export { mailboxOwner } from './data'

/** Mock mail service. Reads resolve at once; sending waits like a network call and stores nothing. */

export async function getFolders(): Promise<EmailFolder[]> {
  return data.folders
}

export async function getLabels(): Promise<EmailLabel[]> {
  return data.labels
}

export async function getMessages(): Promise<EmailMessage[]> {
  return data.messages
}

export function isEmailFolderId(value: unknown): value is EmailFolderId {
  return data.folders.some((folder) => folder.id === value)
}

/** Builds the message that lands in Sent after the simulated delivery. */
export async function sendEmail(draft: EmailDraft): Promise<EmailMessage> {
  await delay(700)
  return {
    id: crypto.randomUUID(),
    folder: 'sent',
    category: 'primary',
    from: data.mailboxOwner,
    to: { name: draft.to, email: draft.to },
    subject: draft.subject,
    body: draft.body
      .split(/\n{2,}/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean),
    sentAt: new Date().toISOString(),
    isRead: true,
    isStarred: false,
    labels: [],
  }
}
