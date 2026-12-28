import { delay } from '@/lib/delay'
import { respond, type RequestOptions } from '@/services/request'

import type { Task, TaskDraft, TaskStatus, TaskTag } from './types'

export * from './types'

/** People a task can be assigned to. */
export const taskAssignees = [
  'Marisol Achterberg',
  'Deshawn Okonkwo',
  'Yuki Tanemura',
  'Brigid Faolain',
  'Ravi Subramanian',
  'Folasade Balogun',
  'Oskar Lindahl',
  'Paloma Quintero',
] as const

type TaskSeed = [
  status: TaskStatus,
  title: string,
  description: string,
  tags: TaskTag[],
  dueDate: string,
  assignees: number[],
  comments: number,
  attachments: number,
]

const seeds: TaskSeed[] = [
  [
    'todo',
    'Draft the spring newsletter',
    'Outline three stories and collect product photos from the studio shoot.',
    ['Marketing'],
    '2027-01-08',
    [3, 7],
    4,
    2,
  ],
  [
    'todo',
    'Audit colour contrast on the checkout',
    'Check every state of the payment form against WCAG AA and list the failures.',
    ['Design', 'Engineering'],
    '2027-01-11',
    [2],
    1,
    0,
  ],
  [
    'todo',
    'Interview five wholesale customers',
    'Find out how they reorder today and where the current flow slows them down.',
    ['Research'],
    '2027-01-14',
    [5, 0],
    7,
    3,
  ],
  [
    'todo',
    'Renew the delivery contract',
    'Compare the two courier quotes and confirm weekend coverage before signing.',
    ['Operations'],
    '2027-01-20',
    [1],
    0,
    1,
  ],
  [
    'in-progress',
    'Rebuild the order history table',
    'Add sorting, a date range filter and CSV export. Keep the page under 100 kB of script.',
    ['Engineering'],
    '2027-01-06',
    [4, 6, 2],
    12,
    4,
  ],
  [
    'in-progress',
    'Write help articles for returns',
    'Cover refunds, exchanges and damaged items, each with a short worked example.',
    ['Support'],
    '2027-01-07',
    [3],
    3,
    0,
  ],
  [
    'in-progress',
    'Design the empty states',
    'One illustration style, six screens. Every empty state names a next step.',
    ['Design'],
    '2027-01-09',
    [7, 2],
    5,
    6,
  ],
  [
    'review',
    'Move image hosting to the new bucket',
    'Copy the originals, switch the URLs behind a flag, then verify a sample of 200 products.',
    ['Engineering', 'Operations'],
    '2027-01-04',
    [6, 1],
    9,
    1,
  ],
  [
    'review',
    'Survey results: delivery expectations',
    'Summarise 412 answers into one page and call out the three clearest patterns.',
    ['Research', 'Marketing'],
    '2027-01-05',
    [5],
    2,
    2,
  ],
  [
    'review',
    'Refresh the onboarding emails',
    'Shorten the welcome series from five emails to three and update the screenshots.',
    ['Marketing', 'Design'],
    '2027-01-12',
    [3, 7, 0],
    6,
    5,
  ],
  [
    'complete',
    'Set up the status page',
    'Public uptime page with incident history and email subscriptions.',
    ['Engineering'],
    '2026-12-18',
    [4],
    8,
    0,
  ],
  [
    'complete',
    'Train the weekend support rota',
    'Two sessions on refunds and escalation, plus a written cheat sheet.',
    ['Support', 'Operations'],
    '2026-12-21',
    [1, 3],
    3,
    2,
  ],
  [
    'complete',
    'Archive last year’s campaigns',
    'Export the reports, tag the assets and remove the retired landing pages.',
    ['Marketing'],
    '2026-12-22',
    [7],
    1,
    9,
  ],
]

const tasks: Task[] = seeds.map(
  ([status, title, description, tags, dueDate, assignees, comments, attachments], index) => ({
    id: `task-${index + 1}`,
    title,
    description,
    status,
    tags,
    dueDate,
    assignees: assignees.flatMap((person) => taskAssignees[person] ?? []),
    comments,
    attachments,
  }),
)

/** Mock task service. Reads wait like a network call; `createTask` waits and returns the saved task. */
export function getTasks(options: RequestOptions = {}): Promise<Task[]> {
  return respond('tasks', 700, options, tasks, [])
}

export async function createTask(draft: TaskDraft): Promise<Task> {
  await delay(600)
  return { ...draft, id: `task-${crypto.randomUUID()}`, comments: 0, attachments: 0 }
}
