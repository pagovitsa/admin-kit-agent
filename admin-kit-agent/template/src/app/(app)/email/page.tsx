import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { today } from '@/lib/format'
import { getFolders, getLabels, getMessages, isEmailFolderId } from '@/services/email'

import { EmailWorkspace } from './_components/email-workspace'

export const metadata: Metadata = { title: 'Email' }

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

export default async function EmailPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const [params, folders, labels, messages] = await Promise.all([
    searchParams,
    getFolders(),
    getLabels(),
    getMessages(),
  ])
  const folder = first(params.folder)

  return (
    <Page>
      <PageHeader title="Email">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Support</Breadcrumb>
          <Breadcrumb>Email</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        {/* "Today" is the calendar day in the app time zone (src/config/locale.ts), decided once here
            on the server and passed down, so the browser's own zone cannot change it. */}
        <EmailWorkspace
          folders={folders}
          labels={labels}
          messages={messages}
          folderId={isEmailFolderId(folder) ? folder : 'inbox'}
          messageId={first(params.m) ?? null}
          today={today()}
        />
      </PageContent>
    </Page>
  )
}
