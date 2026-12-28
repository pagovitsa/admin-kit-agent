'use client'

import { createContext, use, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react'

import { getTasks, taskStatuses, type Task, type TaskStatus, type TaskTag } from '@/services/tasks'

import { statusLabels, type StatusFilter } from './task-meta'

/** Where a moved task lands: next to another task. Without it the task goes to the end of its column. */
export interface MoveTarget {
  id: string
  position: 'before' | 'after'
}

interface TaskState {
  phase: 'loading' | 'error' | 'ready'
  tasks: Task[]
  /** Last change in words, read out by the polite live region. */
  announcement: string
}

type TaskAction =
  | { type: 'loading' }
  | { type: 'loaded'; tasks: Task[] }
  | { type: 'failed' }
  | { type: 'added'; task: Task }
  | { type: 'removed'; id: string }
  | { type: 'restored'; task: Task; index: number }
  | { type: 'moved'; id: string; status: TaskStatus; target?: MoveTarget }

const initialState: TaskState = { phase: 'loading', tasks: [], announcement: '' }

function placeTask(tasks: Task[], task: Task, status: TaskStatus, target?: MoveTarget): Task[] {
  if (target?.id === task.id) return tasks
  const moved = task.status === status ? task : { ...task, status }
  const rest = tasks.filter((item) => item.id !== task.id)

  let index = -1
  if (target) {
    const targetIndex = rest.findIndex((item) => item.id === target.id)
    if (targetIndex >= 0) index = target.position === 'before' ? targetIndex : targetIndex + 1
  }
  if (index < 0) {
    if (!target && task.status === status) return tasks
    const lastInColumn = rest.findLastIndex((item) => item.status === status)
    index = lastInColumn >= 0 ? lastInColumn + 1 : rest.length
  }
  return [...rest.slice(0, index), moved, ...rest.slice(index)]
}

function describeMove(tasks: Task[], task: Task, status: TaskStatus): string {
  const column = tasks.filter((item) => item.status === status)
  const position = column.findIndex((item) => item.id === task.id) + 1
  return `Moved “${task.title}” to ${statusLabels[status]}, position ${position} of ${column.length}.`
}

function taskReducer(state: TaskState, action: TaskAction): TaskState {
  switch (action.type) {
    case 'loading':
      return { ...state, phase: 'loading' }
    case 'loaded':
      return { phase: 'ready', tasks: action.tasks, announcement: '' }
    case 'failed':
      return { ...state, phase: 'error' }
    case 'added':
      return {
        ...state,
        tasks: placeTask(state.tasks, action.task, action.task.status),
        announcement: `Added “${action.task.title}” to ${statusLabels[action.task.status]}.`,
      }
    case 'removed': {
      const task = state.tasks.find((item) => item.id === action.id)
      if (!task) return state
      return {
        ...state,
        tasks: state.tasks.filter((item) => item.id !== action.id),
        announcement: `Deleted “${task.title}”.`,
      }
    }
    case 'restored': {
      if (state.tasks.some((item) => item.id === action.task.id)) return state
      const tasks = [...state.tasks]
      tasks.splice(Math.min(action.index, tasks.length), 0, action.task)
      return { ...state, tasks, announcement: `Restored “${action.task.title}”.` }
    }
    case 'moved': {
      const task = state.tasks.find((item) => item.id === action.id)
      if (!task) return state
      const tasks = placeTask(state.tasks, task, action.status, action.target)
      if (tasks === state.tasks) return state
      return { ...state, tasks, announcement: describeMove(tasks, task, action.status) }
    }
  }
}

export interface TaskActions {
  addTask: (task: Task) => void
  removeTask: (id: string) => void
  /** Puts a deleted task back at `index` in the full list. */
  restoreTask: (task: Task, index: number) => void
  moveTask: (id: string, status: TaskStatus, target?: MoveTarget) => void
  retry: () => void
}

export interface TaskFilters {
  status: StatusFilter
  tags: TaskTag[]
  setStatus: (status: StatusFilter) => void
  setTags: (tags: TaskTag[]) => void
}

const TaskStateContext = createContext<TaskState | null>(null)
const TaskActionsContext = createContext<TaskActions | null>(null)
const TaskFiltersContext = createContext<TaskFilters | null>(null)

/**
 * One task store for every view under /task: tasks and their order, the load phase,
 * the status and tag filters, and a polite live region that reads out each change.
 */
export function TaskProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(taskReducer, initialState)
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState<StatusFilter>('all')
  const [tags, setTags] = useState<TaskTag[]>([])

  useEffect(() => {
    let isCurrent = true
    getTasks()
      .then((tasks) => {
        if (isCurrent) dispatch({ type: 'loaded', tasks })
      })
      .catch(() => {
        if (isCurrent) dispatch({ type: 'failed' })
      })
    return () => {
      isCurrent = false
    }
  }, [attempt])

  const actions = useMemo<TaskActions>(
    () => ({
      addTask: (task) => dispatch({ type: 'added', task }),
      removeTask: (id) => dispatch({ type: 'removed', id }),
      restoreTask: (task, index) => dispatch({ type: 'restored', task, index }),
      moveTask: (id, nextStatus, target) =>
        dispatch({ type: 'moved', id, status: nextStatus, target }),
      retry: () => {
        dispatch({ type: 'loading' })
        setAttempt((current) => current + 1)
      },
    }),
    [],
  )

  const filters = useMemo<TaskFilters>(() => ({ status, tags, setStatus, setTags }), [status, tags])

  return (
    <TaskActionsContext value={actions}>
      <TaskStateContext value={state}>
        <TaskFiltersContext value={filters}>{children}</TaskFiltersContext>
      </TaskStateContext>
      <p role="status" aria-live="polite" className="sr-only">
        {state.announcement}
      </p>
    </TaskActionsContext>
  )
}

function useRequired<T>(value: T | null, name: string): T {
  if (value === null) throw new Error(`${name} must be used inside TaskProvider`)
  return value
}

/** Tasks in board order plus the load phase. */
export function useTaskState(): TaskState {
  return useRequired(use(TaskStateContext), 'useTaskState')
}

/** Stable callbacks that change the store. */
export function useTaskActions(): TaskActions {
  return useRequired(use(TaskActionsContext), 'useTaskActions')
}

export function useTaskFilters(): TaskFilters {
  return useRequired(use(TaskFiltersContext), 'useTaskFilters')
}

export interface TaskGroup {
  status: TaskStatus
  tasks: Task[]
}

export interface TaskView {
  /** One group per status, after the tag filter. Every status is present, even when empty. */
  groups: TaskGroup[]
  /** The groups the status tab lets through. */
  shownGroups: TaskGroup[]
  /** Tasks left after the tag filter, across all statuses. */
  total: number
}

/** The tasks each view should draw, with the shared filters applied. */
export function useTaskView(): TaskView {
  const { tasks } = useTaskState()
  const { status, tags } = useTaskFilters()

  return useMemo(() => {
    const matching =
      tags.length === 0
        ? tasks
        : tasks.filter((task) => task.tags.some((tag) => tags.includes(tag)))
    const groups = taskStatuses.map((groupStatus) => ({
      status: groupStatus,
      tasks: matching.filter((task) => task.status === groupStatus),
    }))
    return {
      groups,
      shownGroups: status === 'all' ? groups : groups.filter((group) => group.status === status),
      total: matching.length,
    }
  }, [tasks, status, tags])
}
