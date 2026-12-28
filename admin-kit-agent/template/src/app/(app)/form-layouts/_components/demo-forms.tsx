'use client'

import { KeyRound } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Form, FormActions, FormGrid, FormRow } from '@/components/ui/form'
import { PasswordField } from '@/components/ui/input-group'
import { Select, SelectItem } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { SocialButton } from '@/components/ui/social-button'
import { Switch } from '@/components/ui/switch'
import { TextAreaField, TextField } from '@/components/ui/text-field'

const SUBMIT_DELAY_MS = 1200

/**
 * Stands in for a request: the form is only submitted once native validation passes, then the
 * button stays pending for a moment and a toast confirms the result.
 */
function useDemoSubmit(successMessage: string) {
  const [isPending, setIsPending] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isPending) return
    setIsPending(true)
    timer.current = window.setTimeout(() => {
      setIsPending(false)
      toast.success(successMessage)
    }, SUBMIT_DELAY_MS)
  }

  return { isPending, onSubmit }
}

/** Contact form: required name, email and topic, and a message of at least 20 characters. */
export function ContactForm() {
  const { isPending, onSubmit } = useDemoSubmit('Message sent. We reply within one working day.')

  return (
    <Form onSubmit={onSubmit}>
      <TextField label="Full name" name="name" autoComplete="name" isRequired />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        spellCheck="false"
        placeholder="name@company.test"
        isRequired
      />
      <Select label="Topic" name="topic" placeholder="Choose a topic" isRequired>
        <SelectItem id="billing">Billing</SelectItem>
        <SelectItem id="orders">Orders and delivery</SelectItem>
        <SelectItem id="account">Account access</SelectItem>
        <SelectItem id="other">Something else</SelectItem>
      </Select>
      <TextAreaField
        label="Message"
        name="message"
        rows={5}
        description="At least 20 characters, so we have enough to go on."
        minLength={20}
        isRequired
      />
      <FormActions>
        <Button type="reset" variant="secondary" isDisabled={isPending}>
          Clear
        </Button>
        <Button type="submit" isPending={isPending}>
          {isPending ? 'Sending…' : 'Send message'}
        </Button>
      </FormActions>
    </Form>
  )
}

/** Sign-in form: email and a password of at least 8 characters, with a single sign-on alternative. */
export function SignInForm() {
  const { isPending, onSubmit } = useDemoSubmit('Signed in. Welcome back.')

  return (
    <Form onSubmit={onSubmit}>
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="username"
        spellCheck="false"
        placeholder="name@company.test"
        isRequired
      />
      <PasswordField
        label="Password"
        name="password"
        autoComplete="current-password"
        minLength={8}
        isRequired
      />
      <Checkbox name="remember" size="sm">
        Keep me signed in on this device
      </Checkbox>
      <Button type="submit" size="lg" className="w-full" isPending={isPending}>
        {isPending ? 'Signing in…' : 'Sign in'}
      </Button>
      <div className="flex items-center gap-3">
        <Separator className="w-auto flex-1" />
        <span className="text-xs leading-4 text-fg-subtle">or</span>
        <Separator className="w-auto flex-1" />
      </div>
      <SocialButton
        provider="single sign-on"
        icon={<KeyRound aria-hidden="true" strokeWidth={1.5} />}
        className="w-full"
        isDisabled={isPending}
      />
    </Form>
  )
}

/** Two-column profile form that collapses to one column on small screens. */
export function ProfileForm() {
  const { isPending, onSubmit } = useDemoSubmit('Profile saved.')

  return (
    <Form onSubmit={onSubmit}>
      <FormGrid>
        <TextField
          label="First name"
          name="firstName"
          autoComplete="given-name"
          defaultValue="Imani"
          isRequired
        />
        <TextField
          label="Last name"
          name="lastName"
          autoComplete="family-name"
          defaultValue="Okafor"
          isRequired
        />
        <TextField
          label="Work email"
          name="email"
          type="email"
          autoComplete="email"
          spellCheck="false"
          defaultValue="imani.okafor@company.test"
          isRequired
        />
        <TextField
          label="Phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          description="Optional. Used only for delivery questions."
          minLength={7}
        />
        <TextField
          label="Job title"
          name="jobTitle"
          autoComplete="organization-title"
          defaultValue="Operations lead"
        />
        <Select label="Time zone" name="timeZone" defaultValue="europe-amsterdam" isRequired>
          <SelectItem id="america-santiago">Santiago (UTC−4)</SelectItem>
          <SelectItem id="africa-lagos">Lagos (UTC+1)</SelectItem>
          <SelectItem id="europe-amsterdam">Amsterdam (UTC+1)</SelectItem>
          <SelectItem id="asia-tokyo">Tokyo (UTC+9)</SelectItem>
        </Select>
        <FormRow>
          <TextAreaField
            label="About"
            name="about"
            rows={4}
            description="Shown on your profile. Up to 280 characters."
            maxLength={280}
          />
        </FormRow>
        <FormActions>
          <Button type="reset" variant="secondary" isDisabled={isPending}>
            Reset
          </Button>
          <Button type="submit" isPending={isPending}>
            {isPending ? 'Saving…' : 'Save profile'}
          </Button>
        </FormActions>
      </FormGrid>
    </Form>
  )
}

const notificationSettings = [
  {
    name: 'orderUpdates',
    label: 'Order updates',
    description: 'When an order is confirmed, shipped or returned.',
    defaultSelected: true,
  },
  {
    name: 'lowStock',
    label: 'Low stock',
    description: 'When a product falls below its reorder level.',
    defaultSelected: true,
  },
  {
    name: 'weeklyDigest',
    label: 'Weekly digest',
    description: 'A summary of the week, every Monday morning.',
    defaultSelected: false,
  },
  {
    name: 'productNews',
    label: 'Product news',
    description: 'New features and changes to the kit, at most once a month.',
    defaultSelected: false,
  },
] as const

/** Settings form: a list of switches saved together with a sender name and reply address. */
export function SettingsForm() {
  const { isPending, onSubmit } = useDemoSubmit('Notification settings saved.')

  return (
    <Form onSubmit={onSubmit}>
      <FormGrid>
        <TextField
          label="Sender name"
          name="senderName"
          autoComplete="off"
          defaultValue="Northwind Supply"
          description="Shown as the sender of every email."
          minLength={2}
          isRequired
        />
        <TextField
          label="Reply-to address"
          name="replyTo"
          type="email"
          autoComplete="off"
          spellCheck="false"
          defaultValue="support@company.test"
          isRequired
        />
      </FormGrid>
      <div className="divide-y divide-line-subtle border-y border-line-subtle">
        {notificationSettings.map((setting) => (
          <Switch
            key={setting.name}
            name={setting.name}
            labelPosition="start"
            description={setting.description}
            defaultSelected={setting.defaultSelected}
            className="py-4"
          >
            {setting.label}
          </Switch>
        ))}
        <Switch
          name="smsAlerts"
          labelPosition="start"
          description="Add a phone number to your profile to turn this on."
          isDisabled
          className="py-4"
        >
          Text message alerts
        </Switch>
      </div>
      <FormActions>
        <Button type="reset" variant="secondary" isDisabled={isPending}>
          Reset
        </Button>
        <Button type="submit" isPending={isPending}>
          {isPending ? 'Saving…' : 'Save settings'}
        </Button>
      </FormActions>
    </Form>
  )
}
