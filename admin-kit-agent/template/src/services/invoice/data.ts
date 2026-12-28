import type { InvoiceKind, InvoiceTemplate } from './types'

export const issuer = {
  name: 'Northfold Studio',
  address: '18 Tannery Row\nLeeds LS2 7QD\nUnited Kingdom',
  email: 'accounts@northfold.example',
}

export const templates: Record<InvoiceKind, InvoiceTemplate> = {
  payment: {
    kind: 'payment',
    name: 'Payment invoice',
    detailsTitle: 'Payment details',
    detailsDescription: 'Where and how the client pays this invoice.',
    previewDetailsTitle: 'Pay to',
    currency: 'USD',
    detailFields: [
      { key: 'bankName', label: 'Bank name' },
      { key: 'accountName', label: 'Account name' },
      { key: 'accountNumber', label: 'Account number' },
      { key: 'paymentReference', label: 'Payment reference' },
    ],
    draft: {
      reference: 'INV-2026-0412',
      issueDate: '2026-12-28',
      dueDate: '2027-01-27',
      client: {
        name: 'Harbourline Freight',
        email: 'finance@harbourline.example',
        address: '7 Quay Street\nRotterdam 3011 AB\nNetherlands',
      },
      items: [
        { id: 'item-1', description: 'Support plan, annual renewal', quantity: 1, unitPrice: 4800 },
        { id: 'item-2', description: 'Additional seats', quantity: 15, unitPrice: 96 },
        {
          id: 'item-3',
          description: 'Onboarding workshop (half day)',
          quantity: 2,
          unitPrice: 650,
        },
      ],
      taxRate: 0.2,
      discount: { type: 'percent', value: 0.1 },
      details: {
        bankName: 'Meridian Cooperative Bank',
        accountName: 'Northfold Studio Ltd',
        accountNumber: 'DEMO 0000 1234 5678',
        paymentReference: 'INV-2026-0412',
      },
      notes: 'Payment is due within 30 days. Thank you for working with us.',
    },
  },
  business: {
    kind: 'business',
    name: 'Business invoice',
    detailsTitle: 'Business details',
    detailsDescription: 'The registration data that must appear on a company-to-company invoice.',
    previewDetailsTitle: 'Business details',
    currency: 'USD',
    detailFields: [
      { key: 'legalName', label: 'Legal name' },
      { key: 'registrationNumber', label: 'Company registration number' },
      { key: 'taxId', label: 'Tax ID' },
      { key: 'purchaseOrder', label: 'Client purchase order' },
    ],
    draft: {
      reference: 'BIZ-2026-0087',
      issueDate: '2026-12-28',
      dueDate: '2027-01-12',
      client: {
        name: 'Quillbrook Studio',
        email: 'accounts@quillbrook.example',
        address: '4 Lantern Yard\nBristol BS1 9XQ\nUnited Kingdom',
      },
      items: [
        { id: 'item-1', description: 'Dashboard design sprint', quantity: 3, unitPrice: 1450 },
        {
          id: 'item-2',
          description: 'Front-end implementation (days)',
          quantity: 12,
          unitPrice: 720,
        },
        { id: 'item-3', description: 'Accessibility review', quantity: 1, unitPrice: 980 },
      ],
      taxRate: 0.2,
      discount: { type: 'fixed', value: 500 },
      details: {
        legalName: 'Northfold Studio Ltd',
        registrationNumber: 'DEMO-00412877',
        taxId: 'DEMO-TAX-318204',
        purchaseOrder: 'PO-7731',
      },
      notes: 'Net 15. Late payments are charged 1.5% interest per month.',
    },
  },
}
