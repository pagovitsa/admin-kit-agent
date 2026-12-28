'use client'

import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { SegmentedControl, SegmentedControlItem } from '@/components/ui/button-group'
import { Form } from '@/components/ui/form'
import { NumberField } from '@/components/ui/number-field'
import { Select, SelectItem } from '@/components/ui/select'
import { delay } from '@/lib/delay'
import { formatCurrency, formatNumber } from '@/lib/format'
import type { MarketRow, TradeSide } from '@/services/stocks'

const sideLabels: Record<TradeSide, string> = {
  buy: 'Buy',
  sell: 'Sell',
}

function isTradeSide(key: unknown): key is TradeSide {
  return key === 'buy' || key === 'sell'
}

/** The fields of the practice order. Submitting waits briefly and confirms with a toast; no order is sent anywhere. */
export function TradeForm({ rows }: { rows: MarketRow[] }) {
  const [side, setSide] = useState<TradeSide>('buy')
  const [symbol, setSymbol] = useState(rows[0]?.symbol ?? '')
  const [shares, setShares] = useState(10)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const selected = rows.find((row) => row.symbol === symbol) ?? rows[0]
  const held = selected?.quantity ?? 0
  const quantity = Number.isFinite(shares) ? shares : 0
  const total = (selected?.price ?? 0) * quantity
  const exceedsHolding = side === 'sell' && quantity > held

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected || quantity < 1 || exceedsHolding) return
    setIsSubmitting(true)
    await delay(600)
    setIsSubmitting(false)
    toast.success(
      `Practice order recorded: ${sideLabels[side].toLowerCase()} ${formatNumber(quantity)} ${selected.symbol} for ${formatCurrency(total)}`,
    )
  }

  return (
    <Form onSubmit={(event) => void submit(event)} className="flex flex-1 flex-col gap-5 space-y-0">
      <SegmentedControl
        aria-label="Order side"
        selectedKeys={[side]}
        onSelectionChange={(keys) => {
          const next = [...keys][0]
          if (isTradeSide(next)) setSide(next)
        }}
        className="flex w-full"
      >
        <SegmentedControlItem id="buy" className="flex-1">
          Buy
        </SegmentedControlItem>
        <SegmentedControlItem id="sell" className="flex-1">
          Sell
        </SegmentedControlItem>
      </SegmentedControl>

      <Select
        label="Company"
        name="symbol"
        value={selected?.symbol ?? null}
        onChange={(key) => {
          if (typeof key === 'string') setSymbol(key)
        }}
      >
        {rows.map((row) => (
          <SelectItem key={row.symbol} id={row.symbol} textValue={`${row.symbol} ${row.name}`}>
            {row.symbol} · {row.name}
          </SelectItem>
        ))}
      </Select>

      <NumberField
        label="Shares"
        name="shares"
        minValue={1}
        step={1}
        value={shares}
        onChange={setShares}
        isInvalid={exceedsHolding}
        errorMessage={`You hold ${formatNumber(held)} shares of ${selected?.symbol ?? 'this company'}. Enter ${formatNumber(held)} or fewer.`}
        description={side === 'sell' ? `You hold ${formatNumber(held)} shares.` : undefined}
      />

      <dl className="flex flex-col gap-2 text-sm leading-5">
        <div className="flex items-center justify-between gap-3">
          <dt className="text-fg-subtle">Price per share</dt>
          <dd className="font-medium text-fg tabular-nums">
            {formatCurrency(selected?.price ?? 0)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-fg-subtle">Estimated total</dt>
          <dd className="font-semibold text-fg tabular-nums">{formatCurrency(total)}</dd>
        </div>
      </dl>

      <Button type="submit" size="lg" className="mt-auto w-full" isPending={isSubmitting}>
        Place practice {sideLabels[side].toLowerCase()} order
      </Button>
    </Form>
  )
}
