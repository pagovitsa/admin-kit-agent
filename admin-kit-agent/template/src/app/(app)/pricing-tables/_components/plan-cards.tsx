'use client'

import { Check } from 'lucide-react'
import { useState } from 'react'
import type { Key } from 'react-aria-components'
import { toast } from 'sonner'

import { Badge } from '@/components/ui/badge'
import { Button, ButtonLink } from '@/components/ui/button'
import { SegmentedControl, SegmentedControlItem } from '@/components/ui/button-group'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/cn'
import { formatCurrency } from '@/lib/format'

import { plans, type Plan } from '../data'

type Billing = 'monthly' | 'yearly'

function isBilling(key: Key | undefined): key is Billing {
  return key === 'monthly' || key === 'yearly'
}

function PlanCard({ plan, billing }: { plan: Plan; billing: Billing }) {
  const perMonth = billing === 'yearly' ? plan.yearly / 12 : plan.monthly
  const titleId = `plan-${plan.id}`

  return (
    <Card
      role="group"
      aria-labelledby={titleId}
      className={cn(
        'flex min-w-0 flex-col',
        plan.popular ? 'border-brand ring-4 ring-brand/20' : null,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id={titleId} className="text-base leading-6 font-semibold tracking-[-0.2px] text-fg">
          {plan.name}
        </h3>
        {plan.popular ? <Badge tone="brand">Most popular</Badge> : null}
      </div>
      <p className="mt-1 text-sm leading-5 text-pretty text-fg-subtle">{plan.description}</p>
      <p className="mt-5 text-sm leading-5 text-fg-subtle">
        <span className="text-[28px] leading-8 font-semibold text-fg tabular-nums">
          {formatCurrency(perMonth, { maximumFractionDigits: 2, minimumFractionDigits: 0 })}
        </span>{' '}
        per month
      </p>
      <p className="mt-1 text-xs leading-4 text-fg-subtle tabular-nums">
        {billing === 'yearly'
          ? `Billed yearly at ${formatCurrency(plan.yearly, { maximumFractionDigits: 0 })}`
          : 'Billed monthly, cancel any time'}
      </p>
      <ul className="mt-5 flex-1 space-y-2.5 border-t border-line-subtle pt-5">
        {plan.features.map((feature) => (
          <li
            key={feature}
            className="flex min-w-0 items-start gap-2.5 text-sm leading-5 text-fg-muted"
          >
            <Check
              aria-hidden="true"
              strokeWidth={1.5}
              className="mt-0.5 size-4 shrink-0 text-success"
            />
            <span className="min-w-0">{feature}</span>
          </li>
        ))}
      </ul>
      {plan.current ? (
        <ButtonLink href="/billing-and-plan" variant="secondary" size="lg" className="mt-6 w-full">
          Manage current plan
        </ButtonLink>
      ) : (
        <Button
          variant={plan.popular ? 'primary' : 'secondary'}
          size="lg"
          className="mt-6 w-full"
          onPress={() =>
            toast.success(
              `${plan.name} selected, billed ${billing}. Nothing is charged in this sample.`,
            )
          }
        >
          Choose {plan.name}
        </Button>
      )}
    </Card>
  )
}

/** Plan cards with a monthly/yearly switch; the popular plan carries a brand outline and a badge. */
export function PlanCards() {
  const [billing, setBilling] = useState<Billing>('monthly')

  return (
    <section aria-labelledby="plan-cards-title" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="min-w-0">
          <h2
            id="plan-cards-title"
            className="text-base leading-6 font-semibold tracking-[-0.2px] text-fg"
          >
            Plan cards
          </h2>
          <p className="mt-0.5 text-sm leading-5 text-fg-subtle">
            Pay yearly and get two months free.
          </p>
        </div>
        <SegmentedControl
          aria-label="Billing period"
          selectedKeys={[billing]}
          onSelectionChange={(keys) => {
            const [key] = keys
            if (isBilling(key)) setBilling(key)
          }}
        >
          <SegmentedControlItem id="monthly">Monthly</SegmentedControlItem>
          <SegmentedControlItem id="yearly">Yearly</SegmentedControlItem>
        </SegmentedControl>
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {plans.map((plan) => (
          <PlanCard key={plan.id} plan={plan} billing={billing} />
        ))}
      </div>
    </section>
  )
}
