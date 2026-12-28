export const taskStatuses = ['todo', 'in-progress', 'review', 'complete'] as const

export type TaskStatus = (typeof taskStatuses)[number]

export const taskTags = [
  'Design',
  'Engineering',
  'Research',
  'Marketing',
  'Operations',
  'Support',
] as const

export type TaskTag = (typeof taskTags)[number]

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  tags: TaskTag[]
  /** ISO calendar date, `YYYY-MM-DD`. */
  dueDate: string
  /** Full names of the people on the task. */
  assignees: string[]
  comments: number
  attachments: number
}

export type TaskDraft = Pick<
  Task,
  'title' | 'description' | 'status' | 'tags' | 'dueDate' | 'assignees'
>
