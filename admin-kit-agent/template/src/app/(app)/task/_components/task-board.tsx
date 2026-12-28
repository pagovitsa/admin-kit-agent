'use client'

import { GripVertical } from 'lucide-react'
import {
  Button as AriaButton,
  DropIndicator,
  GridList,
  GridListItem,
  isTextDropItem,
  useDragAndDrop,
  type DropItem,
} from 'react-aria-components'

import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import type { Task, TaskStatus } from '@/services/tasks'

import { statusDotStyles, statusLabels } from './task-meta'
import {
  TASK_MENU_SELECTOR,
  TaskCounts,
  TaskDue,
  TaskMenu,
  TaskPeople,
  TaskTags,
  focusTaskControl,
} from './task-parts'
import { useTaskActions, useTaskView, type TaskGroup } from './task-store'

/** Private drag type, so cards only drop on the board's own columns. */
const TASK_DRAG_TYPE = 'application/x-admin-kit-task'

function readTaskIds(items: DropItem[]): Promise<string[]> {
  return Promise.all(items.filter(isTextDropItem).map((item) => item.getText(TASK_DRAG_TYPE)))
}

function TaskCard({ task }: { task: Task }) {
  return (
    <GridListItem
      id={task.id}
      textValue={task.title}
      className={cn(
        'group/card cursor-grab rounded-xl border border-line bg-card p-4 ring-brand/20 outline-none',
        'transition-[border-color,box-shadow,opacity] duration-150',
        'data-hovered:border-line-strong',
        'data-focus-visible:border-brand data-focus-visible:ring-4',
        'data-dragging:cursor-grabbing data-dragging:opacity-40',
      )}
    >
      <div data-task={task.id} className="space-y-3">
        <div className="flex items-start gap-1">
          <AriaButton
            slot="drag"
            className={cn(
              '-ms-2 flex size-7 shrink-0 cursor-grab items-center justify-center rounded-md text-icon-subtle ring-brand/20 outline-none',
              'transition-[background-color,color,box-shadow] duration-150',
              'data-focus-visible:ring-4 data-hovered:bg-muted data-hovered:text-icon-muted',
            )}
          >
            <GripVertical aria-hidden="true" strokeWidth={1.5} className="size-4" />
          </AriaButton>
          <h3 className="min-w-0 flex-1 pt-1 text-sm leading-5 font-semibold wrap-anywhere text-fg">
            {task.title}
          </h3>
          <div className="-me-2">
            <TaskMenu task={task} />
          </div>
        </div>
        {task.description ? (
          <p className="line-clamp-3 text-sm leading-5 text-fg-muted">{task.description}</p>
        ) : null}
        <TaskTags task={task} />
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-line-subtle pt-3">
          <TaskDue task={task} />
          <div className="flex items-center gap-3">
            <TaskCounts task={task} />
            <TaskPeople task={task} />
          </div>
        </div>
      </div>
    </GridListItem>
  )
}

function EmptyColumn({ status }: { status: TaskStatus }) {
  return (
    <div className="flex min-h-32 flex-col items-center justify-center rounded-lg border border-dashed border-line-strong px-4 py-6 text-center">
      <p className="text-sm leading-5 font-medium text-fg-muted">
        No tasks in {statusLabels[status]}
      </p>
      <p className="mt-1 text-xs leading-4 text-pretty text-fg-subtle">
        Drop a card here, or choose “Move to” in a card’s menu.
      </p>
    </div>
  )
}

function BoardColumn({ group, isOnly }: { group: TaskGroup; isOnly: boolean }) {
  const { moveTask } = useTaskActions()
  const { status, tasks } = group
  const label = statusLabels[status]
  const headingId = `task-column-${status}`

  const { dragAndDropHooks } = useDragAndDrop({
    getItems: (keys) =>
      tasks
        .filter((task) => keys.has(task.id))
        .map((task) => ({ [TASK_DRAG_TYPE]: task.id, 'text/plain': task.title })),
    acceptedDragTypes: [TASK_DRAG_TYPE],
    getDropOperation: () => 'move',
    onReorder(event) {
      if (event.target.dropPosition === 'on') return
      const target = { id: String(event.target.key), position: event.target.dropPosition }
      for (const key of event.keys) moveTask(String(key), status, target)
    },
    async onInsert(event) {
      if (event.target.dropPosition === 'on') return
      const target = { id: String(event.target.key), position: event.target.dropPosition }
      for (const id of await readTaskIds(event.items)) {
        moveTask(id, status, target)
        focusTaskControl(id, TASK_MENU_SELECTOR)
      }
    },
    async onRootDrop(event) {
      for (const id of await readTaskIds(event.items)) {
        moveTask(id, status)
        focusTaskControl(id, TASK_MENU_SELECTOR)
      }
    },
    renderDropIndicator: (target) => (
      <DropIndicator
        target={target}
        className="-my-[7px] h-0.5 rounded-full bg-transparent outline-none data-drop-target:bg-brand"
      />
    ),
  })

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'flex shrink-0 flex-col rounded-xl bg-subtle p-3',
        isOnly ? 'w-full max-w-xl' : 'w-[min(18rem,80vw)] xl:w-auto xl:min-w-0 xl:flex-1',
      )}
    >
      <div className="flex items-center gap-2 px-1 pb-3">
        <span
          aria-hidden="true"
          className={cn('size-2 rounded-full bg-current', statusDotStyles[status])}
        />
        <h2 id={headingId} className="text-sm leading-5 font-semibold text-fg">
          {label}
        </h2>
        <span className="rounded-full bg-muted-strong px-2 text-xs leading-5 font-medium text-fg tabular-nums">
          {formatNumber(tasks.length)}
          <span className="sr-only"> {tasks.length === 1 ? 'task' : 'tasks'}</span>
        </span>
      </div>
      <GridList
        aria-label={`${label} tasks`}
        items={tasks}
        dragAndDropHooks={dragAndDropHooks}
        renderEmptyState={() => <EmptyColumn status={status} />}
        className={cn(
          'flex min-h-32 flex-1 flex-col gap-3 rounded-lg ring-brand outline-none',
          'transition-[background-color,box-shadow] duration-150',
          'data-drop-target:bg-tint data-drop-target:ring-2 data-focus-visible:ring-2',
        )}
      >
        {(task) => <TaskCard task={task} />}
      </GridList>
    </section>
  )
}

/**
 * Kanban board, one column per status. Cards move by pointer drag, by keyboard drag (Enter on a
 * card's grip, Tab to a column, arrows to a position, Enter to drop) or from the card's menu.
 */
export function TaskBoard() {
  const { shownGroups } = useTaskView()
  const isOnly = shownGroups.length === 1

  return (
    <div
      role="region"
      aria-label="Task board"
      className="relative -mx-2 scrollbar-thin overflow-x-auto overscroll-x-contain px-2 pb-2 lg:-mx-6 lg:px-6"
    >
      <p className="sr-only">
        To move a card with the keyboard, press Enter on its drag handle, Tab to a column, use the
        arrow keys to pick a position and press Enter. Or open the card’s menu and choose a status
        under “Move to”.
      </p>
      <div className="flex items-stretch gap-5">
        {shownGroups.map((group) => (
          <BoardColumn key={group.status} group={group} isOnly={isOnly} />
        ))}
      </div>
    </div>
  )
}
