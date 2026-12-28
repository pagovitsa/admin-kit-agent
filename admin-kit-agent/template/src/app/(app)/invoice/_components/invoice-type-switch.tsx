import Link from 'next/link'

import { cn } from '@/lib/cn'
import type { InvoiceKind } from '@/services/invoice'

const types: readonly { kind: InvoiceKind; label: string; href: string }[] = [
  { kind: 'payment', label: 'Payment', href: '/invoice/payment' },
  { kind: 'business', label: 'Business', href: '/invoice/business' },
]

/** Segmented links between the two invoice builders; looks like SegmentedControl but navigates. */
export function InvoiceTypeSwitch({ current }: { current: InvoiceKind }) {
  return (
    <nav aria-label="Invoice type">
      <ul className="inline-flex max-w-full items-center gap-0.5 rounded-lg bg-muted p-0.5">
        {types.map((type) => (
          <li key={type.kind} className="flex">
            <Link
              href={type.href}
              aria-current={type.kind === current ? 'page' : undefined}
              className={cn(
                'inline-flex h-8 items-center justify-center rounded-md px-3 text-sm leading-5 font-medium whitespace-nowrap',
                'ring-brand/20 transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-4',
                type.kind === current ? 'bg-card text-fg shadow-xs' : 'text-fg-muted hover:text-fg',
              )}
            >
              {type.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
