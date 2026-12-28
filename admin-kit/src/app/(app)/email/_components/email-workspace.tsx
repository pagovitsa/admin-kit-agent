'use client'

import { PanelLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useOptimistic, useState, useTransition } from 'react'

import { IconButton } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Sheet, SheetBody, SheetClose, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/cn'
import type {
  EmailFolder,
  EmailFolderId,
  EmailLabel,
  EmailLabelId,
  EmailMessage,
} from '@/services/email'

import { ComposeDialog } from './compose-dialog'
import { EmailFolders, emailHref } from './email-folders'
import { EmailList } from './email-list'
import { EmailReader } from './email-reader'

/**
 * Three-pane mail client in one card that fills the viewport height. The open folder and message
 * live in the URL (`?folder=<id>&m=<id>`). Below `lg` the folders move into a sheet and the list
 * and the reading pane show one at a time.
 */
export function EmailWorkspace({
  folders,
  labels,
  messages,
  folderId,
  messageId,
  today,
}: {
  folders: EmailFolder[]
  labels: EmailLabel[]
  messages: EmailMessage[]
  folderId: EmailFolderId
  messageId: string | null
  /** The current day as YYYY-MM-DD (UTC), from the server so both renders agree. */
  today: string
}) {
  const router = useRouter()
  const [, startTransition] = useTransition()
  const [activeMessageId, setActiveMessageId] = useOptimistic(messageId)
  const [sent, setSent] = useState<EmailMessage[]>([])
  const [readIds, setReadIds] = useState<readonly string[]>([])
  const [stars, setStars] = useState<Record<string, boolean>>({})
  const [labelId, setLabelId] = useState<EmailLabelId | null>(null)
  const [isComposeOpen, setIsComposeOpen] = useState(false)
  const [isFoldersOpen, setIsFoldersOpen] = useState(false)

  const mailbox = [...sent, ...messages]
    .map((message) => ({
      ...message,
      isRead: message.isRead || message.id === activeMessageId || readIds.includes(message.id),
      isStarred: stars[message.id] ?? message.isStarred,
    }))
    .sort((a, b) => b.sentAt.localeCompare(a.sentAt))

  const counts: Record<EmailFolderId, number> = { inbox: 0, sent: 0, drafts: 0, spam: 0, trash: 0 }
  for (const folder of folders) {
    if (folder.count === 'none') continue
    counts[folder.id] = mailbox.filter(
      (message) => message.folder === folder.id && (folder.count === 'total' || !message.isRead),
    ).length
  }

  const folder = folders.find((item) => item.id === folderId)
  const folderName = folder?.name ?? 'Inbox'
  const inFolder = mailbox.filter(
    (message) =>
      message.folder === folderId && (labelId === null || message.labels.includes(labelId)),
  )
  const active =
    mailbox.find((message) => message.id === activeMessageId && message.folder === folderId) ?? null

  function openMessage(id: string | null) {
    if (id) setReadIds((ids) => (ids.includes(id) ? ids : [...ids, id]))
    startTransition(() => {
      setActiveMessageId(id)
      router.push(emailHref(folderId, id), { scroll: false })
    })
  }

  function toggleStar(id: string, isStarred: boolean) {
    setStars((current) => ({ ...current, [id]: isStarred }))
  }

  function compose() {
    setIsFoldersOpen(false)
    setIsComposeOpen(true)
  }

  const rail = (
    <EmailFolders
      folders={folders}
      counts={counts}
      labels={labels}
      activeFolderId={folderId}
      activeLabelId={labelId}
      onLabelChange={setLabelId}
      onCompose={compose}
      onNavigate={() => setIsFoldersOpen(false)}
    />
  )

  return (
    <Card padding="none" className="flex h-[calc(100dvh-13rem)] min-h-[34rem]">
      <aside
        aria-label="Mailbox"
        className="hidden w-52 shrink-0 scrollbar-thin overflow-y-auto border-e border-line p-3 lg:block"
      >
        {rail}
      </aside>

      <EmailList
        key={folderId}
        folderName={folderName}
        messages={inFolder}
        selectedId={active?.id ?? null}
        today={today}
        showRecipient={folderId === 'sent' || folderId === 'drafts'}
        onSelect={openMessage}
        onToggleStar={toggleStar}
        className={cn('lg:flex', active ? 'hidden' : 'flex')}
        toolbar={
          <IconButton
            aria-label="Open folders and labels"
            variant="secondary"
            size="lg"
            className="lg:hidden"
            onPress={() => setIsFoldersOpen(true)}
          >
            <PanelLeft strokeWidth={1.5} />
          </IconButton>
        }
      />

      <EmailReader
        message={active}
        labels={labels}
        onBack={() => openMessage(null)}
        onToggleStar={toggleStar}
      />

      <Sheet
        side="left"
        isOpen={isFoldersOpen}
        onOpenChange={setIsFoldersOpen}
        className="max-w-[min(100%_-_3rem,20rem)]"
      >
        <SheetHeader>
          <SheetTitle>Mailbox</SheetTitle>
          <SheetClose />
        </SheetHeader>
        <SheetBody className="px-3 py-4">{rail}</SheetBody>
      </Sheet>

      <ComposeDialog
        isOpen={isComposeOpen}
        onOpenChange={setIsComposeOpen}
        onSent={(message) => setSent((current) => [message, ...current])}
      />
    </Card>
  )
}
