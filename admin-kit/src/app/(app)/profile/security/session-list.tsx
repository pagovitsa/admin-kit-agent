'use client'

import { Monitor, Smartphone, Tablet, type LucideIcon } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'

import { Badge, BadgeDot } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { AlertDialog, DialogTrigger } from '@/components/ui/dialog'
import { formatDateTime, formatTimeZoneName } from '@/lib/format'
import { signOutSession, type Session, type SessionDevice } from '@/services/profile'

import { SettingRow } from '../setting-row'

const deviceIcons: Record<SessionDevice, LucideIcon> = {
  desktop: Monitor,
  phone: Smartphone,
  tablet: Tablet,
}

function SessionRow({
  session,
  onSignOut,
}: {
  session: Session
  onSignOut: (session: Session) => Promise<void>
}) {
  const Icon = deviceIcons[session.device]
  const lastActive = `${formatDateTime(session.lastActiveAt)} ${formatTimeZoneName(session.lastActiveAt)}`

  return (
    <li>
      <SettingRow
        icon={<Icon strokeWidth={1.5} />}
        title={session.client}
        description={
          <>
            {session.location} · Last active{' '}
            <time dateTime={session.lastActiveAt}>{lastActive}</time>
          </>
        }
      >
        {session.isCurrent ? (
          <Badge tone="success">
            <BadgeDot />
            This device
          </Badge>
        ) : (
          <DialogTrigger>
            <Button variant="secondary" size="sm" aria-label={`Sign out of ${session.client}`}>
              Sign out
            </Button>
            <AlertDialog
              title={`Sign out of ${session.client}?`}
              actionLabel="Sign out"
              onAction={() => onSignOut(session)}
            >
              That device will need your password, and your second step if it is on, to sign in
              again.
            </AlertDialog>
          </DialogTrigger>
        )}
      </SettingRow>
    </li>
  )
}

/** Devices signed in to the account. Signing one out asks for confirmation first. */
export function SessionList({ initialSessions }: { initialSessions: Session[] }) {
  const [sessions, setSessions] = useState(initialSessions)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const hasOthers = sessions.some((session) => !session.isCurrent)

  async function handleSignOut(session: Session) {
    try {
      await signOutSession(session.id)
    } catch (error) {
      toast.error(`${session.client} could not be signed out. Try again.`)
      throw error
    }
    setSessions((current) => current.filter((item) => item.id !== session.id))
    toast.success(`Signed out of ${session.client}`)
    headingRef.current?.focus()
  }

  return (
    <section aria-labelledby="active-sessions-heading" className="mt-8">
      <h3
        ref={headingRef}
        id="active-sessions-heading"
        tabIndex={-1}
        className="text-sm leading-5 font-semibold text-fg outline-none"
      >
        Active sessions
      </h3>
      <p className="mt-0.5 text-xs leading-4 text-fg-subtle">
        Devices that are signed in to your account. Sign out of any you do not recognise.
      </p>
      <ul className="mt-2 divide-y divide-line-subtle">
        {sessions.map((session) => (
          <SessionRow key={session.id} session={session} onSignOut={handleSignOut} />
        ))}
      </ul>
      {hasOthers ? null : (
        <p
          role="status"
          className="mt-2 rounded-lg bg-subtle px-4 py-3 text-sm leading-5 text-fg-muted"
        >
          You are only signed in on this device.
        </p>
      )}
    </section>
  )
}
