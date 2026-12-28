'use client'

import { AtSign, Copy, Ellipsis } from 'lucide-react'
import { toast } from 'sonner'

import { IconButton } from '@/components/ui/button'
import { Menu, MenuItem, MenuTrigger } from '@/components/ui/menu'
import type { Transaction } from '@/services/dashboard'

async function copyToClipboard(text: string, what: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.success(`${what} copied`)
  } catch {
    toast.error(`${what} could not be copied. Select it and copy it by hand.`)
  }
}

/** Per-row overflow menu, named after its order so each trigger is distinguishable. */
export function TransactionRowActions({ transaction }: { transaction: Transaction }) {
  const orderLabel = `#${transaction.orderNumber}`
  return (
    <MenuTrigger>
      <IconButton
        aria-label={`Actions for order ${orderLabel}`}
        size="xs"
        className="text-icon-subtle data-hovered:text-icon"
      >
        <Ellipsis strokeWidth={1.5} />
      </IconButton>
      <Menu>
        <MenuItem
          icon={<Copy strokeWidth={1.5} />}
          onAction={() => void copyToClipboard(orderLabel, 'Order number')}
        >
          Copy order number
        </MenuItem>
        <MenuItem
          icon={<AtSign strokeWidth={1.5} />}
          onAction={() => void copyToClipboard(transaction.customerEmail, 'Customer email')}
        >
          Copy customer email
        </MenuItem>
      </Menu>
    </MenuTrigger>
  )
}
