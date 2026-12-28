'use client'

import { UserPlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import { Select, SelectItem } from '@/components/ui/select'
import { TextField } from '@/components/ui/text-field'
import { DuplicateMemberError, addTeamMember, teamRoles, type TeamMember } from '@/services/team'

const memberSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Enter the member’s full name.')
    .max(80, 'Use 80 characters or fewer.'),
  email: z.email('Enter an email address like name@company.com.'),
  role: z.enum(teamRoles, 'Choose a role.'),
})

type FieldErrors = Partial<Record<'name' | 'email' | 'role', string[]>>

const roleHelp = 'Admins manage members and billing. Editors change content. Viewers only read.'

interface AddMemberFormProps {
  members: TeamMember[]
  onAdded: (member: TeamMember) => void
  close: () => void
}

function AddMemberForm({ members, onAdded, close }: AddMemberFormProps) {
  const [errors, setErrors] = useState<FieldErrors>({})
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return

    const result = memberSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)))
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors)
      return
    }

    setErrors({})
    setIsSaving(true)
    try {
      const member = await addTeamMember(result.data, members)
      onAdded(member)
      toast.success(`Invitation sent to ${member.name}`)
      close()
    } catch (error) {
      if (error instanceof DuplicateMemberError) {
        setErrors({ email: [`${error.message} Use a different address.`] })
      } else {
        toast.error('The member could not be added. Try again.')
      }
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Form
      validationErrors={errors}
      onSubmit={handleSubmit}
      className="flex min-h-0 flex-1 flex-col space-y-0"
    >
      <DialogHeader>
        <DialogTitle>Add member</DialogTitle>
        <DialogClose isDisabled={isSaving} />
      </DialogHeader>
      <DialogBody className="space-y-4">
        <TextField label="Full name" name="name" autoComplete="off" autoFocus isRequired />
        <TextField
          label="Email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="off"
          spellCheck="false"
          description="We send the invitation to this address."
          isRequired
        />
        <Select label="Role" name="role" defaultValue="Editor" description={roleHelp} isRequired>
          {teamRoles
            .filter((role) => role !== 'Owner')
            .map((role) => (
              <SelectItem key={role} id={role}>
                {role}
              </SelectItem>
            ))}
        </Select>
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" slot="close" isDisabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" isPending={isSaving}>
          {isSaving ? 'Sending…' : 'Send invitation'}
        </Button>
      </DialogFooter>
    </Form>
  )
}

/** "Add member" button with its dialog: name, email and role, validated before the invitation is sent. */
export function AddMemberDialog({
  members,
  onAdded,
  isDisabled,
}: {
  members: TeamMember[]
  onAdded: (member: TeamMember) => void
  isDisabled?: boolean
}) {
  return (
    <DialogTrigger>
      <Button isDisabled={isDisabled}>
        <UserPlus aria-hidden="true" strokeWidth={1.5} />
        Add member
      </Button>
      <Dialog size="sm">
        {({ close }) => <AddMemberForm members={members} onAdded={onAdded} close={close} />}
      </Dialog>
    </DialogTrigger>
  )
}
