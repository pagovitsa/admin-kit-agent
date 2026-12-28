'use client'

import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import type { Task } from '@/services/tasks'

import { statusDotStyles, statusLabels } from './task-meta'
import { TaskCounts, TaskDue, TaskMenu, TaskPeople, TaskTags, focusTaskControl } from './task-parts'
import { useTaskActions, useTaskView, type TaskGroup } from './task-store'

function TaskRow({ task }: { task: Task }) {
  const { moveTask } = useTaskActions()
  const isComplete = task.status === 'complete'

  return (
    <li
      data-task={task.id}
      className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 transition-colors duration-150 hover:bg-subtle sm:px-6"
    >
      <Checkbox
        aria-label={`Mark “${task.title}” complete`}
        isSelected={isComplete}
        onChange={(isSelected: boolean) => {
          moveTask(task.id, isSelected ? 'complete' : 'todo')
          focusTaskControl(task.id, 'input[type="checkbox"]')
        }}
      />
      <div className="min-w-0 flex-1 basis-60 space-y-1.5">
        <p
          className={cn(
            'text-sm leading-5 font-medium wrap-anywhere',
            isComplete ? 'text-fg-subtle line-through' : 'text-fg',
          )}
        >
          {task.title}
        </p>
        <TaskTags task={task} />
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 max-sm:order-last max-sm:w-full max-sm:ps-9">
        <TaskDue task={task} className="sm:w-28" />
        <div className="flex w-16 sm:justify-end">
          <TaskPeople task={task} />
        </div>
        <TaskCounts task={task} />
      </div>
      <TaskMenu task={task} />
    </li>
  )
}

function TaskGroupCard({ group }: { group: TaskGroup }) {
  const headingId = `task-group-${group.status}`
  const label = statusLabels[group.status]

  return (
    <Card padding="none" role="group" aria-labelledby={headingId}>
      <div className="flex items-center gap-2 border-b border-line px-4 py-3.5 sm:px-6">
        <span
          aria-hidden="true"
          className={cn('size-2 rounded-full bg-current', statusDotStyles[group.status])}
        />
        <h2 id={headingId} className="text-base leading-6 font-semibold tracking-[-0.2px] text-fg">
          {label}
        </h2>
        <span className="rounded-full bg-muted px-2 text-xs leading-5 font-medium text-fg-muted tabular-nums">
          {formatNumber(group.tasks.length)}
          <span className="sr-only"> {group.tasks.length === 1 ? 'task' : 'tasks'}</span>
        </span>
      </div>
      {group.tasks.length > 0 ? (
        <ul className="divide-y divide-line-subtle">
          {group.tasks.map((task) => (
            <TaskRow key={task.id} task={task} />
          ))}
        </ul>
      ) : (
        <p className="px-4 py-5 text-sm leading-5 text-fg-subtle sm:px-6">
          Nothing in {label}. Move a task here from its menu, or add a new one.
        </p>
      )}
    </Card>
  )
}

/** Tasks grouped by status. The checkbox completes a task; the row menu moves or deletes it. */
export function TaskList() {
  const { shownGroups } = useTaskView()

  return (
    <div className="space-y-5">
      {shownGroups.map((group) => (
        <TaskGroupCard key={group.status} group={group} />
      ))}
    </div>
  )
}
