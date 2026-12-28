import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'

import { TaskList } from '../_components/task-list'
import { TaskWorkspace } from '../_components/task-workspace'

export const metadata: Metadata = {
  title: 'Task list',
  description: 'Tasks grouped by status, with due dates, owners and a menu to move each one.',
}

export default function TaskListPage() {
  return (
    <Page>
      <PageHeader title="Task list">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Tasks</Breadcrumb>
          <Breadcrumb>List</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <TaskWorkspace view="list">
          <TaskList />
        </TaskWorkspace>
      </PageContent>
    </Page>
  )
}
