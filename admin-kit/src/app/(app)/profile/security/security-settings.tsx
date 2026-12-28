'use client'

import { KeyRound, Smartphone } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { Switch } from '@/components/ui/switch'
import { formatDate } from '@/lib/format'
import { setTwoFactor, type SecurityOverview } from '@/services/profile'

import { SettingRow } from '../setting-row'
import { ChangePasswordDialog } from './change-password-dialog'
import { SessionList, type DisplaySession } from './session-list'

function TwoFactorRow({ initialEnabled }: { initialEnabled: boolean }) {
  const [enabled, setEnabled] = useState(initialEnabled)
  const [isSaving, setIsSaving] = useState(false)

  async function handleChange(next: boolean) {
    setEnabled(next)
    setIsSaving(true)
    try {
      await setTwoFactor(next)
      toast.success(next ? 'Two-step sign-in is on' : 'Two-step sign-in is off')
    } catch {
      setEnabled(!next)
      toast.error('Two-step sign-in could not be changed. Try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <SettingRow
      icon={<Smartphone strokeWidth={1.5} />}
      title="Two-step sign-in"
      description={
        isSaving
          ? 'Saving…'
          : enabled
            ? 'On. You confirm each sign-in with a code from your authenticator app.'
            : 'Off. Add a code from an authenticator app as a second step.'
      }
    >
      <Switch
        aria-label="Two-step sign-in"
        isSelected={enabled}
        isDisabled={isSaving}
        onChange={(next) => void handleChange(next)}
      />
    </SettingRow>
  )
}

/** Password, two-step sign-in and active sessions. */
export function SecuritySettings({
  overview,
}: {
  overview: Omit<SecurityOverview, 'sessions'> & { sessions: DisplaySession[] }
}) {
  return (
    <>
      <div className="-mt-4 divide-y divide-line-subtle">
        <SettingRow
          icon={<KeyRound strokeWidth={1.5} />}
          title="Password"
          description={`Last changed ${formatDate(overview.passwordChangedAt)}`}
        >
          <ChangePasswordDialog />
        </SettingRow>
        <TwoFactorRow initialEnabled={overview.twoFactorEnabled} />
      </div>
      <SessionList initialSessions={overview.sessions} />
    </>
  )
}
