import { Check, Minus } from 'lucide-react'
import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Badge } from '@/components/ui/badge'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { ButtonLink } from '@/components/ui/button'
import { Card, CardSection } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatCurrency } from '@/lib/format'

import { ToastButton } from '../_components/toast-button'
import { PlanCards } from './_components/plan-cards'
import { comparison, plans } from './data'

export const metadata: Metadata = {
  title: 'Pricing tables',
  description: 'Three ways to present plans and prices.',
}

function ComparisonValue({ value }: { value: string | boolean }) {
  if (typeof value === 'string') return value
  return value ? (
    <>
      <Check aria-hidden="true" strokeWidth={1.5} className="inline size-4 text-success" />
      <span className="sr-only">Included</span>
    </>
  ) : (
    <>
      <Minus aria-hidden="true" strokeWidth={1.5} className="inline size-4 text-icon-subtle" />
      <span className="sr-only">Not included</span>
    </>
  )
}

export default function PricingTablesPage() {
  return (
    <Page>
      <PageHeader title="Pricing tables">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>Pages</Breadcrumb>
          <Breadcrumb>Pricing tables</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <PlanCards />
        <Card padding="none" className="min-w-0">
          <CardSection>
            <h2 className="text-base leading-6 font-semibold tracking-[-0.2px] text-fg">
              Compact list
            </h2>
            <p className="mt-0.5 text-sm leading-5 text-fg-subtle">
              One row per plan, for a settings page or a narrow column. Monthly prices.
            </p>
          </CardSection>
          <ul className="divide-y divide-line-subtle">
            {plans.map((plan) => (
              <li key={plan.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-6 py-4">
                <div className="min-w-0 flex-1 basis-56">
                  <p className="flex flex-wrap items-center gap-2 text-sm leading-5 font-semibold text-fg">
                    {plan.name}
                    {plan.current ? <Badge tone="brand">Current plan</Badge> : null}
                  </p>
                  <p className="mt-0.5 text-sm leading-5 text-pretty text-fg-subtle">
                    {plan.description}
                  </p>
                </div>
                <p className="text-sm leading-5 text-fg-subtle">
                  <span className="text-xl leading-7 font-semibold text-fg tabular-nums">
                    {formatCurrency(plan.monthly, { maximumFractionDigits: 0 })}
                  </span>{' '}
                  per month
                </p>
                {plan.current ? (
                  <ButtonLink href="/billing-and-plan" variant="secondary" size="sm">
                    Manage<span className="sr-only"> {plan.name} plan</span>
                  </ButtonLink>
                ) : (
                  <ToastButton
                    variant="secondary"
                    size="sm"
                    message={`${plan.name} selected. Nothing is charged in this sample.`}
                  >
                    Choose<span className="sr-only"> {plan.name}</span>
                  </ToastButton>
                )}
              </li>
            ))}
          </ul>
        </Card>
        <Card padding="none" className="min-w-0">
          <CardSection>
            <h2 className="text-base leading-6 font-semibold tracking-[-0.2px] text-fg">
              Feature comparison
            </h2>
            <p className="mt-0.5 text-sm leading-5 text-fg-subtle">
              Everything each plan includes, side by side.
            </p>
          </CardSection>
          <TableContainer>
            <Table>
              <TableCaption>Features included in each plan</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Feature</TableHead>
                  {plans.map((plan) => (
                    <TableHead key={plan.id} align="center">
                      {plan.name}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {comparison.map((row) => (
                  <TableRow key={row.feature}>
                    <TableHead scope="row" className="py-3.5 text-sm leading-5 font-medium text-fg">
                      {row.feature}
                    </TableHead>
                    {row.values.map((value, index) => (
                      <TableCell
                        key={plans[index]?.id ?? index}
                        align="center"
                        className="whitespace-nowrap text-fg-muted"
                      >
                        <ComparisonValue value={value} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      </PageContent>
    </Page>
  )
}
