'use client'

import { CalendarDays, Ellipsis, MessageSquare, Paperclip, Trash2 } from 'lucide-react'
import { toast } from 'sonner'

import { Avatar, AvatarGroup } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { IconButton } from '@/components/ui/button'
import { Menu, MenuItem, MenuSection, MenuSeparator, MenuTrigger } from '@/components/ui/menu'
import { cn } from '@/lib/cn'
import { formatDate, formatNumber } from '@/lib/format'
import { taskStatuses, type Task, type TaskStatus } from '@/services/tasks'

import { statusLabels, tagTones } from './task-meta'
import { useTaskActions, useTaskState } from './task-store'

const FOCUS_ATTEMPTS = 8

/**
 * Moves focus to a control of a task after the task was re-mounted somewhere else (another column
 * or group). Falls back to the selected status tab when the task is no longer on screen.
 * It checks again on the next frames: a grid that is entered for the first time sends focus to
 * its first row, so the first attempt may not hold.
 */
export function focusTaskControl(taskId: string, selector: string, attempts = FOCUS_ATTEMPTS) {
  requestAnimationFrame(() => {
    const control = document.querySelector<HTMLElement>(`[data-task="${taskId}"] ${selector}`)
    if (control && document.activeElement === control) return
    control?.focus()
    if (attempts > 0) {
      focusTaskControl(taskId, selector, attempts - 1)
    } else if (!control) {
      document
        .querySelector<HTMLElement>('[data-task-tabs] [role="tab"][aria-selected="true"]')
        ?.focus()
    }
  })
}

/** Selector of a task's "Actions" button inside its `data-task` container. */
export const TASK_MENU_SELECTOR = 'button[aria-haspopup]'

/** Tag badges of a task. */
export function TaskTags({ task, className }: { task: Task; className?: string }) {
  return (
    <ul aria-label="Tags" className={cn('flex flex-wrap gap-1.5', className)}>
      {task.tags.map((tag) => (
        <li key={tag} className="flex">
          <Badge tone={tagTones[tag]}>{tag}</Badge>
        </li>
      ))}
    </ul>
  )
}

/** Due date with a calendar icon. */
export function TaskDue({ task, className }: { task: Task; className?: string }) {
  return (
    <p
      className={cn(
        'flex items-center gap-1.5 text-xs leading-4 whitespace-nowrap text-fg-subtle',
        className,
      )}
    >
      <CalendarDays aria-hidden="true" strokeWidth={1.5} className="size-4 text-icon-subtle" />
      <span className="sr-only">Due </span>
      <time dateTime={task.dueDate}>{formatDate(task.dueDate)}</time>
    </p>
  )
}

/** Overlapping avatars of the people on a task. */
export function TaskPeople({ task }: { task: Task }) {
  return (
    <AvatarGroup size={24} max={3} aria-label={`Assigned to ${task.assignees.join(', ')}`}>
      {task.assignees.map((name) => (
        <Avatar key={name} name={name} />
      ))}
    </AvatarGroup>
  )
}

/** Comment and attachment counts. */
export function TaskCounts({ task }: { task: Task }) {
  return (
    <p className="flex items-center gap-3 text-xs leading-4 text-fg-subtle tabular-nums">
      <span className="flex items-center gap-1">
        <MessageSquare aria-hidden="true" strokeWidth={1.5} className="size-4 text-icon-subtle" />
        {formatNumber(task.comments)}
        <span className="sr-only"> {task.comments === 1 ? 'comment' : 'comments'}</span>
      </span>
      <span className="flex items-center gap-1">
        <Paperclip aria-hidden="true" strokeWidth={1.5} className="size-4 text-icon-subtle" />
        {formatNumber(task.attachments)}
        <span className="sr-only"> {task.attachments === 1 ? 'attachment' : 'attachments'}</span>
      </span>
    </p>
  )
}

function isTaskStatus(key: unknown): key is TaskStatus {
  return taskStatuses.some((status) => status === key)
}

/**
 * Row or card menu: "Move to" one of the other statuses (the keyboard and screen reader route for
 * moving a task) and Delete with Undo. Render it inside the task's `data-task` container.
 */
export function TaskMenu({ task }: { task: Task }) {
  const { tasks } = useTaskState()
  const { moveTask, removeTask, restoreTask } = useTaskActions()

  function handleDelete() {
    const index = tasks.findIndex((item) => item.id === task.id)
    removeTask(task.id)
    toast.success(`Deleted “${task.title}”`, {
      action: { label: 'Undo', onClick: () => restoreTask(task, index) },
    })
    focusTaskControl(task.id, TASK_MENU_SELECTOR, 2)
  }

  return (
    <MenuTrigger>
      <IconButton size="xs" aria-label={`Actions for ${task.title}`} className="text-icon-subtle">
        <Ellipsis strokeWidth={1.5} />
      </IconButton>
      <Menu
        onAction={(key) => {
          if (!isTaskStatus(key)) return
          moveTask(task.id, key)
          focusTaskControl(task.id, TASK_MENU_SELECTOR)
        }}
      >
        <MenuSection title="Move to">
          {taskStatuses
            .filter((status) => status !== task.status)
            .map((status) => (
              <MenuItem key={status} id={status}>
                {statusLabels[status]}
              </MenuItem>
            ))}
        </MenuSection>
        <MenuSeparator />
        <MenuItem
          id="delete"
          tone="danger"
          icon={<Trash2 strokeWidth={1.5} />}
          onAction={handleDelete}
        >
          Delete task
        </MenuItem>
      </Menu>
    </MenuTrigger>
  )
}
