'use client'

import { useState } from 'react'
import { toast } from 'sonner'

import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import { formatCurrency } from '@/lib/format'

import { addOns } from '../data'

const initiallyEnabled = addOns.filter((addOn) => addOn.enabled).map((addOn) => addOn.id)

/** "Plan add-ons": each switch takes effect at once and the monthly total follows. */
export function AddOnsCard() {
  const [enabled, setEnabled] = useState<string[]>(initiallyEnabled)
  const total = addOns.reduce(
    (sum, addOn) => (enabled.includes(addOn.id) ? sum + addOn.price : sum),
    0,
  )

  function toggle(id: string, name: string, isSelected: boolean) {
    setEnabled((current) => (isSelected ? [...current, id] : current.filter((item) => item !== id)))
    toast.success(isSelected ? `${name} added to your plan.` : `${name} removed from your plan.`)
  }

  return (
    <Card className="min-w-0">
      <CardHeader className="mb-2">
        <div className="min-w-0">
          <CardTitle>Plan add-ons</CardTitle>
          <CardDescription>Changes apply to your next invoice.</CardDescription>
        </div>
      </CardHeader>
      <div className="divide-y divide-line-subtle">
        {addOns.map((addOn) => (
          <Switch
            key={addOn.id}
            labelPosition="start"
            isSelected={enabled.includes(addOn.id)}
            onChange={(isSelected) => toggle(addOn.id, addOn.name, isSelected)}
            description={`${addOn.description} ${formatCurrency(addOn.price, { maximumFractionDigits: 0 })} per month.`}
            className="py-3.5"
          >
            {addOn.name}
          </Switch>
        ))}
      </div>
      <p
        role="status"
        className="flex items-center justify-between gap-3 border-t border-line pt-4 text-sm leading-5 text-fg-subtle"
      >
        Add-ons total
        <span className="font-semibold text-fg tabular-nums">
          {formatCurrency(total, { maximumFractionDigits: 0 })} per month
        </span>
      </p>
    </Card>
  )
}
