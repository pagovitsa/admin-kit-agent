import { ArrowLeft, Unplug } from 'lucide-react'
import type { Metadata } from 'next'

import { Page, PageContent } from '@/components/shell/page-header'
import { ButtonLink } from '@/components/ui/button'

import { MessageCard } from '../_components/message-card'

export const metadata: Metadata = {
  title: 'Page not found',
  description: 'The page you asked for does not exist or has moved.',
}

export default function ErrorPage() {
  return (
    <Page>
      <PageContent>
        <MessageCard
          icon={<Unplug strokeWidth={1.5} />}
          tone="danger"
          eyebrow="Error 404"
          title="We could not find that page"
          actions={
            <>
              <ButtonLink href="/" size="lg">
                <ArrowLeft aria-hidden="true" strokeWidth={1.5} />
                Back to dashboard
              </ButtonLink>
              <ButtonLink href="/profile/account" variant="secondary" size="lg">
                Open your profile
              </ButtonLink>
            </>
          }
        >
          <p>
            The address may be mistyped, or the page may have been moved or removed. Check the link,
            or start again from the dashboard.
          </p>
        </MessageCard>
      </PageContent>
    </Page>
  )
}
