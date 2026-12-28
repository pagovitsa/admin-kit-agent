import { ArrowUpRight, Check, Clock, ShieldAlert, Sparkles } from 'lucide-react'
import type { Metadata } from 'next'

import { DemoCard, DemoGrid } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Badge, BadgeDot, type BadgeTone } from '@/components/ui/badge'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'

export const metadata: Metadata = { title: 'Badges' }

const tones: { tone: BadgeTone; label: string }[] = [
  { tone: 'neutral', label: 'Draft' },
  { tone: 'brand', label: 'New' },
  { tone: 'success', label: 'Delivered' },
  { tone: 'warning', label: 'Pending' },
  { tone: 'danger', label: 'Failed' },
  { tone: 'info', label: 'Processing' },
  { tone: 'violet', label: 'Shipped' },
  { tone: 'orange', label: 'Refunded' },
]

export default function BadgesPage() {
  return (
    <Page>
      <PageHeader title="Badges">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>UI elements</Breadcrumb>
          <Breadcrumb>Badges</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <DemoGrid>
          <DemoCard title="Tones" description="Eight tones at the small size used in tables.">
            <div className="flex flex-wrap items-center gap-2">
              {tones.map(({ tone, label }) => (
                <Badge key={tone} tone={tone}>
                  {label}
                </Badge>
              ))}
            </div>
          </DemoCard>

          <DemoCard title="Medium size" description="For page headers and detail views.">
            <div className="flex flex-wrap items-center gap-2">
              {tones.map(({ tone, label }) => (
                <Badge key={tone} tone={tone} size="md">
                  {label}
                </Badge>
              ))}
            </div>
          </DemoCard>

          <DemoCard title="With a dot" description="A leading dot for live states.">
            <div className="flex flex-wrap items-center gap-2">
              {tones.map(({ tone, label }) => (
                <Badge key={tone} tone={tone}>
                  <BadgeDot />
                  {label}
                </Badge>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Badge tone="success" size="md">
                <BadgeDot />
                Online
              </Badge>
              <Badge tone="neutral" size="md">
                <BadgeDot />
                Offline
              </Badge>
            </div>
          </DemoCard>

          <DemoCard
            title="With an icon"
            description="Icons are decorative; the text carries the meaning."
          >
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="success">
                <Check aria-hidden="true" strokeWidth={1.5} />
                Verified
              </Badge>
              <Badge tone="warning">
                <Clock aria-hidden="true" strokeWidth={1.5} />
                Awaiting review
              </Badge>
              <Badge tone="danger">
                <ShieldAlert aria-hidden="true" strokeWidth={1.5} />
                Blocked
              </Badge>
              <Badge tone="brand" size="md">
                <Sparkles aria-hidden="true" strokeWidth={1.5} />
                Beta
              </Badge>
              <Badge tone="success" size="md">
                <ArrowUpRight aria-hidden="true" strokeWidth={1.5} />
                12.4%
              </Badge>
            </div>
          </DemoCard>

          <DemoCard title="Counts" description="Numbers use the same pill.">
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-2 text-sm leading-5 font-medium text-fg">
                Inbox <Badge tone="brand">24</Badge>
              </span>
              <span className="flex items-center gap-2 text-sm leading-5 font-medium text-fg">
                Overdue <Badge tone="danger">3</Badge>
              </span>
              <span className="flex items-center gap-2 text-sm leading-5 font-medium text-fg">
                Archived <Badge>1,208</Badge>
              </span>
            </div>
          </DemoCard>

          <DemoCard
            title="Long content"
            description="A badge never grows wider than its container."
          >
            <div className="max-w-56 space-y-2">
              <Badge tone="info" className="max-w-full">
                <span className="truncate">
                  Waiting for the customer to confirm the delivery address
                </span>
              </Badge>
              <Badge tone="violet" size="md" className="max-w-full">
                <BadgeDot />
                <span className="truncate">Partially shipped from two warehouses</span>
              </Badge>
            </div>
          </DemoCard>
        </DemoGrid>
      </PageContent>
    </Page>
  )
}
