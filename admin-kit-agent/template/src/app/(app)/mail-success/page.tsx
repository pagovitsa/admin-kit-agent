import { ArrowLeft, MailCheck } from 'lucide-react'
import type { Metadata } from 'next'

import { Page, PageContent } from '@/components/shell/page-header'
import { ButtonLink } from '@/components/ui/button'

import { MessageCard } from '../_components/message-card'

export const metadata: Metadata = {
  title: 'Email sent',
  description: 'Your message is on its way.',
}

export default function MailSuccessPage() {
  return (
    <Page>
      <PageContent>
        <MessageCard
          icon={<MailCheck strokeWidth={1.5} />}
          tone="success"
          title="Your email is on its way"
          actions={
            <ButtonLink href="/" size="lg">
              <ArrowLeft aria-hidden="true" strokeWidth={1.5} />
              Back to dashboard
            </ButtonLink>
          }
        >
          <p>
            We sent it to the address on your account. It usually arrives within a couple of
            minutes.
          </p>
          <p>Nothing yet? Check your spam folder, then confirm the address in your profile.</p>
        </MessageCard>
      </PageContent>
    </Page>
  )
}
