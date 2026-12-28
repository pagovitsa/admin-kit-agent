import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { today } from '@/lib/format'
import { getConversations } from '@/services/chats'

import { ChatsWorkspace } from './_components/chats-workspace'

export const metadata: Metadata = { title: 'Chats' }

export default async function ChatsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const [{ c }, conversations] = await Promise.all([searchParams, getConversations()])
  const requestedId = Array.isArray(c) ? c[0] : c
  const selectedId = conversations.some((conversation) => conversation.id === requestedId)
    ? (requestedId ?? null)
    : null

  return (
    <Page>
      <PageHeader title="Chats">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Support</Breadcrumb>
          <Breadcrumb>Chats</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        {/* "Today" is the calendar day in the app time zone (src/config/locale.ts), decided once here
            on the server and passed down, so the browser's own zone cannot change it. */}
        <ChatsWorkspace conversations={conversations} selectedId={selectedId} today={today()} />
      </PageContent>
    </Page>
  )
}
