import type { BadgeTone } from '@/components/ui/badge'
import type { TaskStatus, TaskTag } from '@/services/tasks'

export const statusLabels: Record<TaskStatus, string> = {
  todo: 'To do',
  'in-progress': 'In progress',
  review: 'Review',
  complete: 'Complete',
}

/** Text colour for the dot that marks a status; the label always sits next to it. */
export const statusDotStyles: Record<TaskStatus, string> = {
  todo: 'text-fg-subtle',
  'in-progress': 'text-info',
  review: 'text-warning',
  complete: 'text-success',
}

export const tagTones: Record<TaskTag, BadgeTone> = {
  Design: 'violet',
  Engineering: 'info',
  Research: 'orange',
  Marketing: 'brand',
  Operations: 'neutral',
  Support: 'success',
}

export type StatusFilter = TaskStatus | 'all'
