'use client'

import { Check, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { Switch } from '@/components/ui/switch'
import {
  saveNotificationSetting,
  type NotificationGroup,
  type NotificationSetting,
} from '@/services/profile'

import { SectionHeading } from '../section-heading'

type SaveState = 'idle' | 'saving' | 'saved'

function initialValues(groups: NotificationGroup[]): Record<string, boolean> {
  return Object.fromEntries(
    groups.flatMap((group) => group.settings.map((setting) => [setting.id, setting.enabled])),
  )
}

function SaveStatus({ state }: { state: SaveState }) {
  return (
    <p role="status" className="flex h-6 items-center gap-1.5 text-sm leading-5 text-fg-subtle">
      {state === 'saving' ? (
        <>
          <LoaderCircle aria-hidden="true" strokeWidth={1.5} className="size-4 animate-spin" />
          Saving…
        </>
      ) : state === 'saved' ? (
        <>
          <Check aria-hidden="true" strokeWidth={1.5} className="size-4 text-success" />
          All changes saved
        </>
      ) : null}
    </p>
  )
}

function SettingSwitch({
  setting,
  isSelected,
  onChange,
}: {
  setting: NotificationSetting
  isSelected: boolean
  onChange: (settingId: string, enabled: boolean) => void
}) {
  return (
    <li className="py-4">
      <Switch
        labelPosition="start"
        isSelected={isSelected}
        onChange={(enabled) => onChange(setting.id, enabled)}
        description={setting.description}
      >
        {setting.title}
      </Switch>
    </li>
  )
}

/** Email preferences in groups. Each switch saves on change; the header shows the saving state. */
export function NotificationSettings({ groups }: { groups: NotificationGroup[] }) {
  const [values, setValues] = useState(() => initialValues(groups))
  const [pendingSaves, setPendingSaves] = useState(0)
  const [hasSaved, setHasSaved] = useState(false)

  async function handleChange(settingId: string, enabled: boolean) {
    setValues((current) => ({ ...current, [settingId]: enabled }))
    setPendingSaves((count) => count + 1)
    try {
      await saveNotificationSetting(settingId, enabled)
      setHasSaved(true)
    } catch {
      setValues((current) => ({ ...current, [settingId]: !enabled }))
      toast.error('That preference could not be saved. Try again.')
    } finally {
      setPendingSaves((count) => count - 1)
    }
  }

  const saveState: SaveState = pendingSaves > 0 ? 'saving' : hasSaved ? 'saved' : 'idle'

  return (
    <>
      <SectionHeading
        title="Notifications"
        description="Choose which emails you receive. Changes save as you go."
      >
        <SaveStatus state={saveState} />
      </SectionHeading>
      <div className="space-y-8">
        {groups.map((group) => (
          <section key={group.id} aria-labelledby={`notifications-${group.id}`}>
            <h3
              id={`notifications-${group.id}`}
              className="text-sm leading-5 font-semibold text-fg"
            >
              {group.title}
            </h3>
            <p className="mt-0.5 text-xs leading-4 text-fg-subtle">{group.description}</p>
            <ul className="mt-2 divide-y divide-line-subtle">
              {group.settings.map((setting) => (
                <SettingSwitch
                  key={setting.id}
                  setting={setting}
                  isSelected={values[setting.id] ?? false}
                  onChange={(settingId, enabled) => void handleChange(settingId, enabled)}
                />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  )
}
