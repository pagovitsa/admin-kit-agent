'use client'

import { Check, ListFilter } from 'lucide-react'
import type { Selection } from 'react-aria-components'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Menu, MenuItem, MenuSection, MenuTrigger } from '@/components/ui/menu'
import { formatNumber } from '@/lib/format'
import { TRANSACTION_STATUSES, type TransactionStatus } from '@/services/dashboard'

import { statusLabels } from './columns'

function toStatuses(selection: Selection): Set<TransactionStatus> {
  if (selection === 'all') return new Set(TRANSACTION_STATUSES)
  return new Set(TRANSACTION_STATUSES.filter((status) => selection.has(status)))
}

export interface StatusFilterProps {
  /** Statuses to show. Empty means no filter. */
  selected: ReadonlySet<TransactionStatus>
  onChange: (selected: Set<TransactionStatus>) => void
}

/** Multi-select menu that narrows the transactions table to the chosen statuses. */
export function StatusFilter({ selected, onChange }: StatusFilterProps) {
  return (
    <MenuTrigger>
      <Button variant="secondary" size="lg">
        <ListFilter aria-hidden="true" strokeWidth={1.5} />
        Status
        {selected.size > 0 ? (
          <Badge tone="brand">
            {formatNumber(selected.size)}
            <span className="sr-only"> selected</span>
          </Badge>
        ) : null}
      </Button>
      <Menu
        selectionMode="multiple"
        selectedKeys={selected}
        onSelectionChange={(selection) => onChange(toStatuses(selection))}
      >
        <MenuSection title="Show status">
          {TRANSACTION_STATUSES.map((status) => (
            <MenuItem
              key={status}
              id={status}
              icon={
                selected.has(status) ? <Check strokeWidth={1.5} /> : <span className="size-4" />
              }
            >
              {statusLabels[status]}
            </MenuItem>
          ))}
        </MenuSection>
      </Menu>
    </MenuTrigger>
  )
}
