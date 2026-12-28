'use client'

import { parseDate, parseTime } from '@internationalized/date'
import { Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import { TimeField } from '@/components/ui/date-field'
import { DatePicker } from '@/components/ui/date-picker'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Form, FormGrid } from '@/components/ui/form'
import { Select, SelectItem } from '@/components/ui/select'
import { TextField } from '@/components/ui/text-field'
import { cn } from '@/lib/cn'
import { eventTones, type CalendarEvent, type CalendarEventDraft } from '@/services/calendar'

import { toneDotStyles, toneLabels } from './calendar-utils'

/** What the dialog is editing: a new event on a date, or an existing one. */
export type EventDialogTarget =
  { mode: 'create'; date: string } | { mode: 'edit'; event: CalendarEvent }

const eventSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Give the event a title of at least 2 characters.')
    .max(80, 'Use 80 characters or fewer.'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Enter the full date.'),
  time: z
    .string()
    .regex(/^\d{2}:\d{2}/, 'Enter a start time.')
    .transform((value) => value.slice(0, 5)),
  tone: z.enum(eventTones, 'Choose a colour.'),
})

type FieldErrors = Partial<Record<keyof CalendarEventDraft, string[]>>

const DEFAULT_TIME = '09:00'

interface EventFormProps {
  target: EventDialogTarget
  onSave: (draft: CalendarEventDraft, id: string | null) => void
  onDelete: (event: CalendarEvent) => void
  close: () => void
}

function EventForm({ target, onSave, onDelete, close }: EventFormProps) {
  const [errors, setErrors] = useState<FieldErrors>({})
  const existing = target.mode === 'edit' ? target.event : null

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = eventSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)))
    if (!result.success) {
      setErrors(z.flattenError(result.error).fieldErrors)
      return
    }
    onSave(result.data, existing?.id ?? null)
    close()
  }

  return (
    <Form
      validationErrors={errors}
      onSubmit={handleSubmit}
      className="flex min-h-0 flex-1 flex-col space-y-0"
    >
      <DialogHeader>
        <DialogTitle>{existing ? 'Edit event' : 'Add event'}</DialogTitle>
        <DialogClose />
      </DialogHeader>
      <DialogBody className="space-y-4">
        <TextField
          label="Title"
          name="title"
          defaultValue={existing?.title ?? ''}
          autoComplete="off"
          autoFocus
          isRequired
        />
        <FormGrid className="gap-4">
          <DatePicker
            label="Date"
            name="date"
            defaultValue={parseDate(target.mode === 'edit' ? target.event.date : target.date)}
            isRequired
          />
          <TimeField
            label="Start time"
            name="time"
            defaultValue={parseTime(existing?.time ?? DEFAULT_TIME)}
            isRequired
          />
        </FormGrid>
        <Select
          label="Colour"
          name="tone"
          defaultValue={existing?.tone ?? 'brand'}
          description="Only a visual label. The title carries the meaning."
          isRequired
        >
          {eventTones.map((tone) => (
            <SelectItem key={tone} id={tone} textValue={toneLabels[tone]}>
              <span className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={cn('size-2.5 rounded-full', toneDotStyles[tone])}
                />
                {toneLabels[tone]}
              </span>
            </SelectItem>
          ))}
        </Select>
      </DialogBody>
      <DialogFooter>
        {existing ? (
          <Button
            variant="danger-secondary"
            className="sm:me-auto"
            onPress={() => {
              onDelete(existing)
              close()
            }}
          >
            <Trash2 aria-hidden="true" strokeWidth={1.5} />
            Delete event
          </Button>
        ) : null}
        <Button variant="secondary" slot="close">
          Cancel
        </Button>
        <Button type="submit">{existing ? 'Save changes' : 'Add event'}</Button>
      </DialogFooter>
    </Form>
  )
}

export interface EventDialogProps {
  /** Kept while the dialog closes so its content does not change mid-animation. */
  target: EventDialogTarget | null
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  onSave: (draft: CalendarEventDraft, id: string | null) => void
  onDelete: (event: CalendarEvent) => void
}

/** Add or edit an event: title, date, start time and colour, validated before saving. */
export function EventDialog({ target, isOpen, onOpenChange, onSave, onDelete }: EventDialogProps) {
  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange}>
      {({ close }) =>
        target ? (
          <EventForm target={target} onSave={onSave} onDelete={onDelete} close={close} />
        ) : null
      }
    </Dialog>
  )
}
