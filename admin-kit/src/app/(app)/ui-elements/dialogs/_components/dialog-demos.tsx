'use client'

import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  AlertDialog,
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

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

/** Destructive and neutral confirmations; confirming keeps the dialog open with a spinner until the work settles. */
export function ConfirmationDemos() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <DialogTrigger>
        <Button variant="danger-secondary">Delete 3 invoices</Button>
        <AlertDialog
          title="Delete 3 invoices?"
          actionLabel="Delete invoices"
          onAction={async () => {
            await wait(1200)
            toast.success('3 invoices deleted')
          }}
        >
          The invoices are removed for everyone in the workspace. This cannot be undone.
        </AlertDialog>
      </DialogTrigger>

      <DialogTrigger>
        <Button variant="secondary">Publish price list</Button>
        <AlertDialog
          tone="neutral"
          title="Publish the spring price list?"
          actionLabel="Publish price list"
          cancelLabel="Keep as draft"
          onAction={async () => {
            await wait(1200)
            toast.success('Spring price list published')
          }}
        >
          Customers will see the new prices straight away. You can go back to the previous list from
          Pricing history.
        </AlertDialog>
      </DialogTrigger>
    </div>
  )
}

/** Dialog that holds a form: invalid fields block the submit, a valid submit closes the dialog. */
export function FormDialogDemo() {
  return (
    <DialogTrigger>
      <Button>Invite a member</Button>
      <Dialog size="sm">
        {({ close }) => (
          <Form
            className="flex min-h-0 flex-1 flex-col space-y-0"
            onSubmit={(event) => {
              event.preventDefault()
              const email = new FormData(event.currentTarget).get('email')
              close()
              toast.success(
                `Invitation sent to ${typeof email === 'string' ? email : 'the new member'}`,
              )
            }}
          >
            <DialogHeader>
              <DialogTitle>Invite a member</DialogTitle>
              <DialogClose aria-label="Close invite dialog" />
            </DialogHeader>
            <DialogBody className="space-y-4">
              <TextField
                label="Work email"
                name="email"
                type="email"
                autoComplete="off"
                spellCheck="false"
                placeholder="name@company.test"
                isRequired
                autoFocus
              />
              <Select label="Role" name="role" defaultValue="editor" isRequired>
                <SelectItem id="viewer">Viewer</SelectItem>
                <SelectItem id="editor">Editor</SelectItem>
                <SelectItem id="admin">Administrator</SelectItem>
              </Select>
            </DialogBody>
            <DialogFooter>
              <Button variant="secondary" slot="close">
                Cancel
              </Button>
              <Button type="submit">Send invitation</Button>
            </DialogFooter>
          </Form>
        )}
      </Dialog>
    </DialogTrigger>
  )
}
