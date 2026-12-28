import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'

import { TaskBoard } from '../_components/task-board'
import { TaskWorkspace } from '../_components/task-workspace'

export const metadata: Metadata = {
  title: 'Task board',
  description: 'Kanban board: drag cards between columns, or move them from the keyboard.',
}

export default function TaskBoardPage() {
  return (
    <Page>
      <PageHeader title="Task board">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Tasks</Breadcrumb>
          <Breadcrumb>Kanban</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <TaskWorkspace view="kanban">
          <TaskBoard />
        </TaskWorkspace>
      </PageContent>
    </Page>
  )
}
