import type { Metadata } from 'next'

import { DemoCard, DemoGrid, DemoLabel } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { Meter, ProgressBar, ProgressCircle, type ProgressTone } from '@/components/ui/progress'
import { Skeleton, SkeletonText } from '@/components/ui/skeleton'
import { PageSpinner, Spinner } from '@/components/ui/spinner'

export const metadata: Metadata = { title: 'Progress' }

const tones: { tone: ProgressTone; label: string; value: number }[] = [
  { tone: 'brand', label: 'Importing customers', value: 62 },
  { tone: 'success', label: 'Backup', value: 100 },
  { tone: 'warning', label: 'Syncing stock levels', value: 48 },
  { tone: 'danger', label: 'Retrying failed payments', value: 17 },
  { tone: 'info', label: 'Indexing documents', value: 81 },
]

export default function ProgressPage() {
  return (
    <Page>
      <PageHeader title="Progress">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>UI elements</Breadcrumb>
          <Breadcrumb>Progress</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <DemoGrid>
          <DemoCard
            title="Progress bar"
            description="Label on the left, value on the right, in five tones."
          >
            <div className="space-y-5">
              {tones.map(({ tone, label, value }) => (
                <ProgressBar key={tone} tone={tone} label={label} value={value} />
              ))}
            </div>
          </DemoCard>

          <DemoCard
            title="Sizes and states"
            description="Small bars, bars without a visible label, empty, and unknown duration."
          >
            <div className="space-y-5">
              <ProgressBar size="sm" label="Small bar" value={35} />
              <ProgressBar aria-label="Upload without a visible label" value={70} />
              <ProgressBar label="Not started" value={0} />
              <ProgressBar label="Preparing the export…" isIndeterminate />
              <ProgressBar label="Files" value={128} maxValue={512} valueLabel="128 of 512 files" />
              <ProgressBar
                label="Recalculating the landed cost of every open purchase order in all currencies"
                value={54}
              />
            </div>
          </DemoCard>

          <DemoCard
            title="Meter"
            description="A quantity in a known range, not task progress. Pick the tone from the value."
          >
            <div className="space-y-5">
              <Meter label="Storage used" value={38} tone="success" valueLabel="38 GB of 100 GB" />
              <Meter label="API quota" value={76} tone="warning" />
              <Meter
                label="Seats in use"
                value={24}
                maxValue={25}
                tone="danger"
                valueLabel="24 of 25"
              />
              <Meter size="sm" label="Password strength" value={60} tone="info" valueLabel="Fair" />
            </div>
          </DemoCard>

          <DemoCard
            title="Progress circle"
            description="Three sizes; the value is shown in the centre from medium up."
          >
            <div className="flex flex-wrap items-center gap-6">
              <ProgressCircle aria-label="Upload progress, small" size="sm" value={40} />
              <ProgressCircle aria-label="Upload progress, medium" size="md" value={65} />
              <ProgressCircle
                aria-label="Upload progress, large"
                size="lg"
                value={90}
                tone="success"
              />
              <ProgressCircle aria-label="Quota used" size="lg" value={96} tone="danger" />
              <ProgressCircle aria-label="Sync progress" size="md" value={25} tone="warning" />
              <ProgressCircle aria-label="Loading the report" size="md" isIndeterminate />
            </div>
          </DemoCard>

          <DemoCard
            title="Spinner"
            description="For short waits of unknown length. Each one has a screen-reader label."
          >
            <DemoLabel>Sizes</DemoLabel>
            <div className="flex flex-wrap items-center gap-5">
              <Spinner size="sm" label="Loading, small" />
              <Spinner size="md" label="Loading, medium" />
              <Spinner size="lg" label="Loading, large" />
              <Spinner size="xl" label="Loading, extra large" />
              <Spinner size="lg" label="Saving" className="text-brand" />
            </div>
            <DemoLabel className="mt-5">Centred in a panel</DemoLabel>
            <div className="h-32 rounded-xl border border-dashed border-line">
              <PageSpinner label="Loading orders…" />
            </div>
          </DemoCard>

          <DemoCard
            title="Skeleton"
            description="For content whose shape is known. Announce loading once on the container."
          >
            <div aria-busy="true" className="space-y-5">
              <p role="status" className="sr-only">
                Loading sample list…
              </p>
              {[0, 1, 2].map((row) => (
                <div key={row} className="flex items-center gap-3">
                  <Skeleton className="size-10 rounded-full" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
              ))}
              <SkeletonText lines={3} />
            </div>
          </DemoCard>
        </DemoGrid>
      </PageContent>
    </Page>
  )
}
