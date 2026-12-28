'use client'

import { today, type CalendarDate } from '@internationalized/date'
import { Plus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { Checkbox, CheckboxGroup } from '@/components/ui/checkbox'
import { DatePicker } from '@/components/ui/date-picker'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Form, FormGrid } from '@/components/ui/form'
import { Select, SelectItem } from '@/components/ui/select'
import { TextAreaField, TextField } from '@/components/ui/text-field'
import { localeConfig } from '@/config/locale'
import { createTask, taskAssignees, taskStatuses, taskTags } from '@/services/tasks'

import { statusLabels } from './task-meta'
import { useTaskActions, useTaskFilters } from './task-store'

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Give the task a title of at least 3 characters.')
    .max(90, 'Use 90 characters or fewer.'),
  description: z.string().trim().max(280, 'Use 280 characters or fewer.'),
  status: z.enum(taskStatuses, 'Choose a status.'),
  dueDate: z.string().regex(ISO_DATE, 'Enter a due date.'),
  assignee: z.enum(taskAssignees, 'Choose who owns the task.'),
  tags: z.array(z.enum(taskTags)).min(1, 'Pick at least one tag.'),
})

type FieldErrors = Partial<Record<keyof z.infer<typeof taskSchema>, string[]>>

function AddTaskForm({ close }: { close: () => void }) {
  const { addTask } = useTaskActions()
  const filters = useTaskFilters()
  const [dueDate, setDueDate] = useState<CalendarDate | null>(() =>
    today(localeConfig.timeZone).add({ weeks: 1 }),
  )
  const [errors, setErrors] = useState<FieldErrors>({})
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return

    const form = new FormData(event.currentTarget)
    const result = taskSchema.safeParse({
      title: form.get('title'),
      description: form.get('description'),
      status: form.get('status'),
      dueDate: dueDate?.toString() ?? '',
      assignee: form.get('assignee'),
      tags: form.getAll('tags'),
    })
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors)
      return
    }

    setErrors({})
    setIsSaving(true)
    try {
      const { assignee, ...draft } = result.data
      const task = await createTask({ ...draft, assignees: [assignee] })
      addTask(task)
      toast.success(`Added “${task.title}” to ${statusLabels[task.status]}`)
      close()
    } catch {
      toast.error('The task could not be saved. Try again.')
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
        <DialogTitle>Add task</DialogTitle>
        <DialogClose isDisabled={isSaving} />
      </DialogHeader>
      <DialogBody className="space-y-4">
        <TextField label="Title" name="title" autoComplete="off" autoFocus isRequired />
        <TextAreaField
          label="Description"
          name="description"
          rows={3}
          description="Optional. What does done look like?"
        />
        <FormGrid className="gap-4">
          <Select
            label="Status"
            name="status"
            defaultValue={filters.status === 'all' ? 'todo' : filters.status}
            isRequired
          >
            {taskStatuses.map((status) => (
              <SelectItem key={status} id={status}>
                {statusLabels[status]}
              </SelectItem>
            ))}
          </Select>
          <DatePicker
            label="Due date"
            name="dueDate"
            value={dueDate}
            onChange={setDueDate}
            isRequired
          />
        </FormGrid>
        <Select label="Assignee" name="assignee" placeholder="Choose a person" isRequired>
          {taskAssignees.map((name) => (
            <SelectItem key={name} id={name}>
              {name}
            </SelectItem>
          ))}
        </Select>
        <CheckboxGroup label="Tags" name="tags" isRequired>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3">
            {taskTags.map((tag) => (
              <Checkbox key={tag} value={tag} size="sm">
                {tag}
              </Checkbox>
            ))}
          </div>
        </CheckboxGroup>
      </DialogBody>
      <DialogFooter>
        <Button variant="secondary" slot="close" isDisabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" isPending={isSaving}>
          {isSaving ? 'Adding…' : 'Add task'}
        </Button>
      </DialogFooter>
    </Form>
  )
}

/** "Add task" button with its dialog. The new task lands at the end of the chosen status. */
export function AddTaskDialog({ isDisabled }: { isDisabled?: boolean }) {
  return (
    <DialogTrigger>
      <Button isDisabled={isDisabled}>
        <Plus aria-hidden="true" strokeWidth={1.5} />
        Add task
      </Button>
      <Dialog>{({ close }) => <AddTaskForm close={close} />}</Dialog>
    </DialogTrigger>
  )
}
