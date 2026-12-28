'use client'

import { FileText, Inbox, OctagonAlert, PenLine, Send, Trash2, type LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { useId } from 'react'
import { ToggleButton } from 'react-aria-components'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import type { EmailFolder, EmailFolderId, EmailLabel, EmailLabelId } from '@/services/email'

const folderIcons: Record<EmailFolderId, LucideIcon> = {
  inbox: Inbox,
  sent: Send,
  drafts: FileText,
  spam: OctagonAlert,
  trash: Trash2,
}

const labelDots: Record<EmailLabelId, string> = {
  customers: 'bg-info',
  billing: 'bg-warning',
  product: 'bg-accent-purple',
  team: 'bg-success',
}

const rowStyles = [
  'flex min-h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm leading-5 font-medium text-fg-muted',
  'ring-brand/20 transition-[background-color,color,box-shadow] duration-150 outline-none',
].join(' ')

/** `/email` link for a folder and, optionally, an open message. Inbox is the default and stays out of the URL. */
export function emailHref(folderId: EmailFolderId, messageId?: string | null): string {
  const params = new URLSearchParams()
  if (folderId !== 'inbox') params.set('folder', folderId)
  if (messageId) params.set('m', messageId)
  const query = params.toString()
  return query ? `/email?${query}` : '/email'
}

function FolderLink({
  folder,
  count,
  isActive,
  onNavigate,
}: {
  folder: EmailFolder
  count: number
  isActive: boolean
  onNavigate?: () => void
}) {
  const Icon = folderIcons[folder.id]
  return (
    <Link
      href={emailHref(folder.id)}
      scroll={false}
      aria-current={isActive ? 'page' : undefined}
      onClick={onNavigate}
      className={cn(
        rowStyles,
        'focus-visible:ring-4',
        isActive ? 'bg-tint text-fg' : 'hover:bg-tint hover:text-fg',
      )}
    >
      <Icon aria-hidden="true" className="size-4.5 shrink-0 text-icon-subtle" strokeWidth={1.5} />
      <span className="min-w-0 flex-1 truncate">{folder.name}</span>
      {count > 0 ? (
        <span className="text-xs leading-4 text-fg-subtle tabular-nums">
          {count}
          <span className="sr-only">{folder.count === 'unread' ? ' unread' : ' messages'}</span>
        </span>
      ) : null}
    </Link>
  )
}

/** Mailbox rail: Compose, the folders with their counts, and labels that filter the open folder. */
export function EmailFolders({
  folders,
  counts,
  labels,
  activeFolderId,
  activeLabelId,
  onLabelChange,
  onCompose,
  onNavigate,
}: {
  folders: EmailFolder[]
  counts: Record<EmailFolderId, number>
  labels: EmailLabel[]
  activeFolderId: EmailFolderId
  activeLabelId: EmailLabelId | null
  onLabelChange: (labelId: EmailLabelId | null) => void
  onCompose: () => void
  /** Called when a folder link is followed, e.g. to close the mobile sheet. */
  onNavigate?: () => void
}) {
  const labelsHeadingId = useId()

  return (
    <div className="flex flex-col gap-5">
      <Button size="lg" className="w-full" onPress={onCompose}>
        <PenLine aria-hidden="true" strokeWidth={1.5} />
        Compose
      </Button>
      <nav aria-label="Mail folders">
        <ul className="flex flex-col gap-0.5">
          {folders.map((folder) => (
            <li key={folder.id}>
              <FolderLink
                folder={folder}
                count={counts[folder.id]}
                isActive={folder.id === activeFolderId}
                onNavigate={onNavigate}
              />
            </li>
          ))}
        </ul>
      </nav>
      <div role="group" aria-labelledby={labelsHeadingId}>
        <h2 id={labelsHeadingId} className="px-2.5 text-xs leading-4 font-semibold text-fg-subtle">
          Filter by label
        </h2>
        <ul className="mt-2 flex flex-col gap-0.5">
          {labels.map((label) => (
            <li key={label.id}>
              <ToggleButton
                isSelected={label.id === activeLabelId}
                onChange={(isSelected) => onLabelChange(isSelected ? label.id : null)}
                className={cn(
                  rowStyles,
                  'cursor-default data-focus-visible:ring-4 data-hovered:bg-tint data-hovered:text-fg data-selected:bg-tint data-selected:text-fg',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn('mx-1.25 size-2 shrink-0 rounded-full', labelDots[label.id])}
                />
                <span className="min-w-0 flex-1 truncate text-start">{label.name}</span>
              </ToggleButton>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
