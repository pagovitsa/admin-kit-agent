'use client'

import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Form, FormActions, FormGrid, FormRow } from '@/components/ui/form'
import { Select, SelectItem } from '@/components/ui/select'
import { TextAreaField, TextField } from '@/components/ui/text-field'
import { formatNumber } from '@/lib/format'
import { updateProfile, type Profile } from '@/services/profile'

import { AvatarField } from './avatar-field'

const BIO_LIMIT = 280

const accountSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Enter your full name, at least 2 characters.')
    .max(80, 'Use 80 characters or fewer.'),
  email: z.email('Enter an email address like name@example.com.'),
  phone: z
    .string()
    .trim()
    .regex(
      /^\+?[0-9][0-9 ()-]{6,19}$/,
      'Enter a phone number with 7 to 20 digits, e.g. +30 21 0555 0142.',
    ),
  country: z.string().min(1, 'Choose your country.'),
  bio: z
    .string()
    .trim()
    .max(BIO_LIMIT, `Keep your bio to ${formatNumber(BIO_LIMIT)} characters or fewer.`),
})

type FieldErrors = Partial<Record<keyof z.infer<typeof accountSchema>, string[]>>

export interface AccountFormProps {
  profile: Profile
  countries: ReadonlyArray<{ id: string; name: string }>
}

/** Account details form: validates on submit, shows field errors inline, then saves with a toast. */
export function AccountForm({ profile, countries }: AccountFormProps) {
  const [errors, setErrors] = useState<FieldErrors>({})
  const [isSaving, setIsSaving] = useState(false)
  const [formKey, setFormKey] = useState(0)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return

    const result = accountSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)))
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors)
      return
    }

    setErrors({})
    setIsSaving(true)
    try {
      await updateProfile(result.data)
      toast.success('Profile saved')
    } catch {
      toast.error('Your profile could not be saved. Try again.')
    } finally {
      setIsSaving(false)
    }
  }

  function handleReset() {
    setErrors({})
    setFormKey((key) => key + 1)
  }

  return (
    <Form key={formKey} validationErrors={errors} onSubmit={handleSubmit}>
      <FormGrid>
        <FormRow>
          <AvatarField name={profile.fullName} initialSrc={profile.avatarUrl} />
        </FormRow>
        <TextField
          label="Full name"
          name="fullName"
          defaultValue={profile.fullName}
          autoComplete="name"
          isRequired
        />
        <TextField
          label="Email"
          name="email"
          type="email"
          defaultValue={profile.email}
          autoComplete="email"
          spellCheck="false"
          isRequired
        />
        <TextField
          label="Phone"
          name="phone"
          type="tel"
          inputMode="tel"
          defaultValue={profile.phone}
          autoComplete="tel"
          isRequired
        />
        <Select
          label="Country"
          name="country"
          defaultValue={profile.country}
          autoComplete="country"
          placeholder="Choose a country"
          isRequired
        >
          {countries.map((country) => (
            <SelectItem key={country.id} id={country.id}>
              {country.name}
            </SelectItem>
          ))}
        </Select>
        <FormRow>
          <TextAreaField
            label="Bio"
            name="bio"
            defaultValue={profile.bio}
            rows={4}
            description={`A short introduction for your team, up to ${formatNumber(BIO_LIMIT)} characters.`}
          />
        </FormRow>
        <FormActions>
          <Button variant="secondary" size="lg" onPress={handleReset} isDisabled={isSaving}>
            Discard changes
          </Button>
          <Button type="submit" size="lg" isPending={isSaving}>
            {isSaving ? 'Saving…' : 'Save changes'}
          </Button>
        </FormActions>
      </FormGrid>
    </Form>
  )
}
