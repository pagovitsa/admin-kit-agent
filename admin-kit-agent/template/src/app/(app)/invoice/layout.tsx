import type { ReactNode } from 'react'

import './print.css'

/** Shared by both invoice builders: loads the print rules that reduce the page to the invoice preview. */
export default function InvoiceLayout({ children }: { children: ReactNode }) {
  return children
}
