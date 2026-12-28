'use client'

import { Columns3, ListFilter, ListTodo, Rows3 } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Key, Selection } from 'react-aria-components'

import { Button, ButtonLink } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState, ErrorState } from '@/components/ui/empty-state'
import { Menu, MenuItem, MenuSection, MenuSeparator, MenuTrigger } from '@/components/ui/menu'
import { Skeleton } from '@/components/ui/skeleton'
import { Tab, TabList, TabPanel, Tabs } from '@/components/ui/tabs'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { taskStatuses, taskTags, type TaskTag } from '@/services/tasks'

import { AddTaskDialog } from './add-task-dialog'
import { statusLabels, type StatusFilter } from './task-meta'
import { useTaskActions, useTaskFilters, useTaskState, useTaskView } from './task-store'

export type TaskViewName = 'list' | 'kanban'

const views: { id: TaskViewName; href: string; label: string; icon: ReactNode }[] = [
  {
    id: 'list',
    href: '/task/list',
    label: 'List',
    icon: <Rows3 aria-hidden="true" strokeWidth={1.5} />,
  },
  {
    id: 'kanban',
    href: '/task/kanban',
    label: 'Board',
    icon: <Columns3 aria-hidden="true" strokeWidth={1.5} />,
  },
]

const statusFilters: StatusFilter[] = ['all', ...taskStatuses]

function isStatusFilter(key: Key): key is StatusFilter {
  return statusFilters.some((status) => status === key)
}

function isTaskTag(key: Key): key is TaskTag {
  return taskTags.some((tag) => tag === key)
}

function ViewSwitch({ view }: { view: TaskViewName }) {
  return (
    <nav aria-label="Task views" className="flex gap-0.5 rounded-lg bg-muted p-0.5">
      {views.map(({ id, href, label, icon }) => (
        <ButtonLink
          key={id}
          href={href}
          variant="ghost"
          size="sm"
          aria-current={id === view ? 'page' : undefined}
          className={cn(
            'rounded-md text-fg-muted',
            id === view ? 'bg-card text-fg shadow-xs hover:bg-card' : null,
          )}
        >
          {icon}
          {label}
        </ButtonLink>
      ))}
    </nav>
  )
}

function TagFilter() {
  const { tags, setTags } = useTaskFilters()

  function handleSelection(keys: Selection) {
    setTags(keys === 'all' ? [...taskTags] : taskTags.filter((tag) => keys.has(tag)))
  }

  return (
    <MenuTrigger>
      <Button
        variant="secondary"
        aria-label={tags.length === 0 ? 'Filter by tag' : `Filter by tag, ${tags.length} selected`}
      >
        <ListFilter aria-hidden="true" strokeWidth={1.5} />
        Filter
        {tags.length > 0 ? (
          <span
            aria-hidden="true"
            className="rounded-full bg-tone-brand-bg px-1.5 text-xs leading-5 text-tone-brand-fg tabular-nums"
          >
            {tags.length}
          </span>
        ) : null}
      </Button>
      <Menu
        aria-label="Filter by tag"
        onAction={(key) => {
          if (!isTaskTag(key)) setTags([])
        }}
      >
        <MenuSection
          title="Tags"
          selectionMode="multiple"
          selectedKeys={tags}
          onSelectionChange={handleSelection}
        >
          {taskTags.map((tag) => (
            <MenuItem key={tag} id={tag}>
              {tag}
            </MenuItem>
          ))}
        </MenuSection>
        <MenuSeparator />
        <MenuItem id="clear" isDisabled={tags.length === 0}>
          Clear filter
        </MenuItem>
      </Menu>
    </MenuTrigger>
  )
}

function ListSkeleton() {
  return (
    <div className="space-y-5">
      {[4, 3].map((rows, group) => (
        <Card key={group} padding="none">
          <div className="border-b border-line px-6 py-4">
            <Skeleton className="h-5 w-32" />
          </div>
          {Array.from({ length: rows }, (_, row) => (
            <div
              key={row}
              className="flex items-center gap-4 border-line-subtle px-6 py-4 not-last:border-b"
            >
              <Skeleton className="size-5 rounded-md" />
              <Skeleton className="h-5 max-w-72 flex-1" />
              <Skeleton className="hidden h-5 w-24 sm:block" />
              <Skeleton className="size-6 rounded-full" />
            </div>
          ))}
        </Card>
      ))}
    </div>
  )
}

function BoardSkeleton() {
  return (
    <div className="flex gap-5 overflow-hidden">
      {[3, 3, 2, 2].map((cards, column) => (
        <div
          key={column}
          className="w-72 shrink-0 space-y-3 rounded-xl bg-subtle p-3 xl:w-auto xl:flex-1"
        >
          <Skeleton className="m-1 h-5 w-28" />
          {Array.from({ length: cards }, (_, card) => (
            <Card key={card} className="space-y-3 p-4">
              <Skeleton className="h-5 w-4/5" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="size-6 rounded-full" />
            </Card>
          ))}
        </div>
      ))}
    </div>
  )
}

/**
 * Shared frame of the task views: status tabs with counts, the view switch, the tag filter and
 * "Add task". Draws the loading, error and empty states; `children` is the list or the board.
 */
export function TaskWorkspace({ view, children }: { view: TaskViewName; children: ReactNode }) {
  const { phase } = useTaskState()
  const { retry } = useTaskActions()
  const { status, tags, setStatus, setTags } = useTaskFilters()
  const { groups, total } = useTaskView()
  const isReady = phase === 'ready'

  const counts: Record<StatusFilter, number> = {
    all: total,
    todo: 0,
    'in-progress': 0,
    review: 0,
    complete: 0,
  }
  for (const group of groups) counts[group.status] = group.tasks.length

  let content: ReactNode
  if (phase === 'loading') {
    content = (
      <>
        <p role="status" className="sr-only">
          Loading tasks…
        </p>
        {view === 'list' ? <ListSkeleton /> : <BoardSkeleton />}
      </>
    )
  } else if (phase === 'error') {
    content = (
      <Card>
        <ErrorState
          titleAs="h2"
          title="Tasks could not be loaded"
          message="The task service did not answer. Check your connection and try again."
          onRetry={retry}
        />
      </Card>
    )
  } else if (total === 0) {
    content = (
      <Card>
        {tags.length > 0 ? (
          <EmptyState
            titleAs="h2"
            icon={<ListFilter strokeWidth={1.5} />}
            title="No tasks have these tags"
            description="Nothing matches the tag filter. Clear it to see every task again."
            action={
              <Button variant="secondary" size="sm" onPress={() => setTags([])}>
                Clear filter
              </Button>
            }
          />
        ) : (
          <EmptyState
            titleAs="h2"
            icon={<ListTodo strokeWidth={1.5} />}
            title="No tasks yet"
            description="Use “Add task” to create the first one. It shows up in the list and on the board."
          />
        )}
      </Card>
    )
  } else {
    content = children
  }

  return (
    <Tabs
      selectedKey={status}
      onSelectionChange={(key) => {
        if (isStatusFilter(key)) setStatus(key)
      }}
    >
      <Card
        padding="none"
        data-task-tabs=""
        className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3 px-4 pt-3 sm:px-6"
      >
        <TabList aria-label="Tasks by status" className="order-last w-full xl:order-none xl:w-auto">
          {statusFilters.map((id) => (
            <Tab key={id} id={id}>
              {id === 'all' ? 'All tasks' : statusLabels[id]}
              <span className="rounded-full bg-muted px-1.5 text-xs leading-5 text-fg-muted tabular-nums">
                {isReady ? formatNumber(counts[id]) : '–'}
              </span>
            </Tab>
          ))}
        </TabList>
        <div className="flex flex-wrap items-center gap-2 xl:pb-3">
          <ViewSwitch view={view} />
          <TagFilter />
          <AddTaskDialog isDisabled={!isReady} />
        </div>
      </Card>
      <TabPanel id={status} aria-busy={phase === 'loading'}>
        {content}
      </TabPanel>
    </Tabs>
  )
}
