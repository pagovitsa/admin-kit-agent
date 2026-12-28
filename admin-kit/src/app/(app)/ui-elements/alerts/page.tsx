import type { Metadata } from 'next'

import { DemoCard, DemoGrid } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import {
  Alert,
  AlertActions,
  AlertDescription,
  AlertTitle,
  DismissibleAlert,
} from '@/components/ui/alert'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { Button, ButtonLink } from '@/components/ui/button'

export const metadata: Metadata = { title: 'Alerts' }

export default function AlertsPage() {
  return (
    <Page>
      <PageHeader title="Alerts">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>UI elements</Breadcrumb>
          <Breadcrumb>Alerts</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <DemoGrid>
          <DemoCard title="Tones" description="Title and description for each of the four tones.">
            <div className="space-y-3">
              <Alert tone="info">
                <AlertTitle>Scheduled maintenance</AlertTitle>
                <AlertDescription>
                  Reports will be read-only on Sunday between 02:00 and 03:00 UTC.
                </AlertDescription>
              </Alert>
              <Alert tone="success">
                <AlertTitle>Payout sent</AlertTitle>
                <AlertDescription>
                  The March payout is on its way and should arrive within two working days.
                </AlertDescription>
              </Alert>
              <Alert tone="warning">
                <AlertTitle>Storage is almost full</AlertTitle>
                <AlertDescription>
                  You have used 92% of the workspace storage. Uploads stop at 100%.
                </AlertDescription>
              </Alert>
              <Alert tone="danger">
                <AlertTitle>Card declined</AlertTitle>
                <AlertDescription>
                  The last renewal payment failed. Update the card to keep the workspace active.
                </AlertDescription>
              </Alert>
            </div>
          </DemoCard>

          <DemoCard title="Title only" description="Short messages need no description.">
            <div className="space-y-3">
              <Alert tone="info">
                <AlertTitle>A new version of the export is available.</AlertTitle>
              </Alert>
              <Alert tone="success">
                <AlertTitle>Changes saved.</AlertTitle>
              </Alert>
              <Alert tone="warning">
                <AlertTitle>Your trial ends in three days.</AlertTitle>
              </Alert>
              <Alert tone="danger">
                <AlertTitle>The import stopped at row 214.</AlertTitle>
              </Alert>
            </div>
          </DemoCard>

          <DemoCard title="With actions" description="Offer the next step right under the message.">
            <div className="space-y-3">
              <Alert tone="warning">
                <AlertTitle>Two-step sign-in is off</AlertTitle>
                <AlertDescription>
                  Accounts without a second step are easier to take over.
                </AlertDescription>
                <AlertActions>
                  <Button size="sm">Turn it on</Button>
                  <Button size="sm" variant="ghost">
                    Remind me later
                  </Button>
                </AlertActions>
              </Alert>
              <Alert tone="danger">
                <AlertTitle>Sync failed</AlertTitle>
                <AlertDescription>
                  The warehouse feed did not respond. Stock levels may be out of date.
                </AlertDescription>
                <AlertActions>
                  <Button size="sm" variant="danger">
                    Retry sync
                  </Button>
                  <ButtonLink size="sm" variant="ghost" href="/ui-elements/alerts">
                    View sync log
                  </ButtonLink>
                </AlertActions>
              </Alert>
            </div>
          </DemoCard>

          <DemoCard
            title="Dismissible and long content"
            description="The close button is named after the message; long text and unbroken strings wrap."
          >
            <div className="space-y-3">
              <DismissibleAlert tone="info" dismissLabel="Dismiss keyboard shortcut tip">
                <AlertTitle>Tip: press ⌘&nbsp;K to search from anywhere.</AlertTitle>
              </DismissibleAlert>
              <DismissibleAlert tone="success" dismissLabel="Dismiss invitation message">
                <AlertTitle>Invitations sent</AlertTitle>
                <AlertDescription>
                  Twelve people were invited to the Northern region workspace. They have seven days
                  to accept before the links expire, after which you can send them again from the
                  Members page. Anyone who already has an account is added straight away and only
                  gets a short notification.
                </AlertDescription>
              </DismissibleAlert>
              <Alert tone="danger">
                <AlertTitle>Webhook rejected</AlertTitle>
                <AlertDescription>
                  https://hooks.example.test/v2/endpoints/orders/created/0f3c9a7e51d24b6c8a1e7d2f9b4c6a80/retry
                </AlertDescription>
              </Alert>
            </div>
          </DemoCard>
        </DemoGrid>
      </PageContent>
    </Page>
  )
}
