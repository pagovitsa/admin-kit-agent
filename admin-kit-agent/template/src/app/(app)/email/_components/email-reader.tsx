'use client'

import { ArrowLeft, MailOpen, Reply } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'

import { Avatar } from '@/components/ui/avatar'
import { Badge, type BadgeTone } from '@/components/ui/badge'
import { Button, IconButton } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { ScrollArea } from '@/components/ui/scroll-area'
import { TextAreaField } from '@/components/ui/text-field'
import { formatDateTime, formatTimeZoneName } from '@/lib/format'
import {
  mailboxOwner,
  type EmailLabel,
  type EmailLabelId,
  type EmailMessage,
} from '@/services/email'

import { StarToggle } from './star-toggle'

const labelTones: Record<EmailLabelId, BadgeTone> = {
  customers: 'info',
  billing: 'warning',
  product: 'violet',
  team: 'success',
}

function ReplyForm({ recipient }: { recipient: string }) {
  const [reply, setReply] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (reply.trim() === '') return
    toast.success(`Reply sent to ${recipient}`)
    setReply('')
  }

  return (
    <form onSubmit={handleSubmit} className="shrink-0 space-y-3 border-t border-line p-4 sm:px-6">
      <TextAreaField
        label={`Reply to ${recipient}`}
        name="reply"
        placeholder="Write your reply…"
        rows={3}
        value={reply}
        onChange={setReply}
        isRequired
      />
      <div className="flex justify-end">
        <Button type="submit">
          <Reply aria-hidden="true" strokeWidth={1.5} />
          Send reply
        </Button>
      </div>
    </form>
  )
}

/** Right pane: the open email with its reply box, or a prompt to pick one. */
export function EmailReader({
  message,
  labels,
  onBack,
  onToggleStar,
}: {
  message: EmailMessage | null
  labels: EmailLabel[]
  onBack: () => void
  onToggleStar: (id: string, isStarred: boolean) => void
}) {
  if (!message) {
    return (
      <section
        aria-label="Reading pane"
        className="hidden min-w-0 flex-1 items-center justify-center lg:flex"
      >
        <EmptyState
          icon={<MailOpen strokeWidth={1.5} />}
          title="No email selected"
          titleAs="h2"
          description="Choose an email from the list to read it here, or write a new one with Compose."
        />
      </section>
    )
  }

  const isOwn = message.from.email === mailboxOwner.email
  const counterpart = isOwn ? message.to : message.from
  const messageLabels = labels.filter((label) => message.labels.includes(label.id))

  return (
    <section aria-label="Reading pane" className="flex min-w-0 flex-1 flex-col">
      <header className="flex shrink-0 items-start gap-2 border-b border-line px-3 py-3 sm:px-6 sm:py-4">
        <IconButton
          aria-label="Back to message list"
          size="md"
          className="-ms-1 lg:hidden"
          onPress={onBack}
        >
          <ArrowLeft strokeWidth={1.5} />
        </IconButton>
        <div className="min-w-0 flex-1 py-1.5 lg:py-0">
          <h2 className="text-base leading-6 font-semibold tracking-[-0.2px] wrap-anywhere text-fg">
            {message.subject}
          </h2>
          {messageLabels.length > 0 ? (
            <ul aria-label="Labels" className="mt-2 flex flex-wrap gap-1.5">
              {messageLabels.map((label) => (
                <li key={label.id} className="flex">
                  <Badge tone={labelTones[label.id]}>{label.name}</Badge>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <StarToggle
          subject={message.subject}
          isStarred={message.isStarred}
          onChange={(isStarred) => onToggleStar(message.id, isStarred)}
          className="mt-1 lg:mt-0"
        />
      </header>

      <ScrollArea
        aria-label="Email content"
        className="flex-1 rounded-none px-4 py-4 sm:px-6 sm:py-5"
      >
        <div className="flex items-center gap-3">
          <Avatar name={message.from.name} aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm leading-5 font-semibold text-fg">
              {message.from.name}{' '}
              <span className="font-normal text-fg-subtle">&lt;{message.from.email}&gt;</span>
            </p>
            <p className="truncate text-xs leading-4 text-fg-subtle">
              To {isOwn ? message.to.name : 'you'} ·{' '}
              <time dateTime={message.sentAt}>
                {formatDateTime(message.sentAt)} {formatTimeZoneName(message.sentAt)}
              </time>
            </p>
          </div>
        </div>
        <div className="mt-5 max-w-prose space-y-4 text-sm leading-6 text-fg-muted">
          {message.body.map((paragraph, index) => (
            <p key={index} className="wrap-anywhere whitespace-pre-line">
              {paragraph}
            </p>
          ))}
        </div>
      </ScrollArea>

      <ReplyForm key={message.id} recipient={counterpart.name} />
    </section>
  )
}
