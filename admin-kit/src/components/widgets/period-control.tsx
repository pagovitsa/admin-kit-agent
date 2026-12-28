'use client'

import type { Key } from 'react-aria-components'

import { SegmentedControl, SegmentedControlItem } from '@/components/ui/button-group'
import { Select, SelectItem } from '@/components/ui/select'
import { cn } from '@/lib/cn'

export interface PeriodOption<T extends string> {
  id: T
  label: string
}

export interface PeriodControlProps<T extends string> {
  /** Names the control, e.g. "Campaign period". */
  label: string
  options: ReadonlyArray<PeriodOption<T>>
  value: T
  onChange: (value: T) => void
  className?: string
}

function findOption<T extends string>(
  options: ReadonlyArray<PeriodOption<T>>,
  key: Key | null | undefined,
) {
  return options.find((option) => option.id === key)
}

/** Segmented period or range switch for a card header (7 / 30 / 90 days, 1W … All). */
export function PeriodControl<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: PeriodControlProps<T>) {
  return (
    <SegmentedControl
      aria-label={label}
      selectedKeys={[value]}
      onSelectionChange={(keys) => {
        const next = findOption(options, [...keys][0])
        if (next) onChange(next.id)
      }}
      className={className}
    >
      {options.map((option) => (
        <SegmentedControlItem key={option.id} id={option.id} className="h-7 px-2.5">
          {option.label}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  )
}

/** The same choice as a compact select, for two or three long labels (Monthly / Yearly). */
export function PeriodSelect<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: PeriodControlProps<T>) {
  return (
    <Select
      aria-label={label}
      size="sm"
      className={cn('w-28', className)}
      value={value}
      onChange={(key) => {
        const next = findOption(options, key)
        if (next) onChange(next.id)
      }}
    >
      {options.map((option) => (
        <SelectItem key={option.id} id={option.id}>
          {option.label}
        </SelectItem>
      ))}
    </Select>
  )
}
