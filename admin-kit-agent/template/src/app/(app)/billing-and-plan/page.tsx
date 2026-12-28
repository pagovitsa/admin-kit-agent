import { CreditCard } from 'lucide-react'
import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Badge } from '@/components/ui/badge'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { ButtonLink } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Meter, type ProgressTone } from '@/components/ui/progress'
import { formatCurrency, formatDate, formatFileSize, formatNumber } from '@/lib/format'

import { ToastButton } from '../_components/toast-button'
import { AddOnsCard } from './_components/add-ons-card'
import { PaymentMethodDialog } from './_components/payment-method-dialog'
import { TaxDetailsCard } from './_components/tax-details-card'
import { TransactionsTable } from './_components/transactions-table'
import { currentPlan, quotas, type Quota } from './data'

export const metadata: Metadata = {
  title: 'Billing and plan',
  description: 'Your plan, payment method, invoices and usage.',
}

function formatQuotaValue(value: number, unit: Quota['unit']): string {
  return unit === 'bytes' ? formatFileSize(value) : formatNumber(value)
}

function quotaTone(share: number): ProgressTone {
  if (share >= 0.9) return 'danger'
  if (share >= 0.75) return 'warning'
  return 'brand'
}

export default function BillingAndPlanPage() {
  return (
    <Page>
      <PageHeader title="Billing and plan">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Pages</Breadcrumb>
          <Breadcrumb>Billing and plan</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card className="min-w-0">
            <CardHeader>
              <CardTitle>Current plan</CardTitle>
              <ButtonLink href="/pricing-tables" variant="secondary" size="sm">
                Manage<span className="sr-only"> plan</span>
              </ButtonLink>
            </CardHeader>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-2xl leading-8 font-semibold text-fg">{currentPlan.name}</p>
              <Badge tone="success">Active</Badge>
            </div>
            <p className="mt-1 text-sm leading-5 text-fg-subtle">
              <span className="font-medium text-fg tabular-nums">
                {formatCurrency(currentPlan.price)}
              </span>{' '}
              per month, billed monthly
            </p>
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-line-subtle pt-4 text-sm leading-5">
              <div className="min-w-0">
                <dt className="text-xs leading-4 text-fg-subtle">Renews on</dt>
                <dd className="mt-0.5 font-medium text-fg">{formatDate(currentPlan.renewsOn)}</dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs leading-4 text-fg-subtle">Seats included</dt>
                <dd className="mt-0.5 font-medium text-fg tabular-nums">
                  {formatNumber(currentPlan.seats)}
                </dd>
              </div>
            </dl>
          </Card>
          <Card className="min-w-0">
            <CardHeader>
              <CardTitle>Payment method</CardTitle>
              <PaymentMethodDialog />
            </CardHeader>
            <div className="flex min-w-0 items-center gap-3 rounded-lg border border-line bg-subtle p-4">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-tone-brand-bg text-tone-brand-fg"
              >
                <CreditCard strokeWidth={1.5} className="size-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm leading-5 font-medium text-fg tabular-nums">
                  Sample card <span aria-hidden="true">•••• •••• ••••</span>
                  <span className="sr-only">ending in</span> 0000
                </p>
                <p className="text-xs leading-4 text-fg-subtle">
                  Expires 12/2030 · placeholder, not a real card
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-5 text-pretty text-fg-subtle">
              The next charge of {formatCurrency(currentPlan.price)} is taken on{' '}
              {formatDate(currentPlan.renewsOn)}.
            </p>
          </Card>
        </div>
        <TransactionsTable />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card className="min-w-0">
            <CardHeader>
              <div className="min-w-0">
                <CardTitle>Resource usage and quotas</CardTitle>
                <CardDescription>Usage resets on the first day of each month.</CardDescription>
              </div>
              <ToastButton
                variant="secondary"
                size="sm"
                message="Quota request sent. We reply within one working day."
              >
                Increase quota
              </ToastButton>
            </CardHeader>
            <div className="space-y-5">
              {quotas.map((quota) => (
                <Meter
                  key={quota.id}
                  label={quota.label}
                  value={quota.used}
                  maxValue={quota.limit}
                  valueLabel={`${formatQuotaValue(quota.used, quota.unit)} of ${formatQuotaValue(quota.limit, quota.unit)}`}
                  tone={quotaTone(quota.used / quota.limit)}
                />
              ))}
            </div>
          </Card>
          <AddOnsCard />
        </div>
        <TaxDetailsCard />
      </PageContent>
    </Page>
  )
}
