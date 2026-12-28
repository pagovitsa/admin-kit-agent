export interface TermsSubsection {
  title: string
  paragraphs: string[]
}

export interface TermsSection {
  /** Anchor id, used by the table of contents. */
  id: string
  title: string
  paragraphs: string[]
  /** Bulleted obligations or examples that follow the paragraphs. */
  points?: string[]
  subsections?: TermsSubsection[]
}

/** ISO date the terms last changed. */
export const TERMS_UPDATED_AT = '2026-11-16'

export const termsSections: TermsSection[] = [
  {
    id: 'agreement',
    title: 'Agreement to these terms',
    paragraphs: [
      'These terms are a contract between you and the company that operates this service. By creating an account, or by using the service on behalf of an organisation, you agree to them. If you are accepting for an organisation, you confirm that you are allowed to do so.',
      'If you do not agree with any part of these terms, do not use the service. You can close your account at any time from your profile.',
    ],
  },
  {
    id: 'accounts',
    title: 'Your account',
    paragraphs: [
      'You need an account to use most of the service. Give accurate details when you sign up and keep them current, because we use them to reach you about billing and security.',
    ],
    points: [
      'Keep your password private and turn on two-step sign-in where you can.',
      'You are responsible for what happens under your account, including what your team members do.',
      'Tell us straight away if you think someone else has accessed your account.',
    ],
    subsections: [
      {
        title: 'Team members',
        paragraphs: [
          'The account owner decides who is invited and what each person may do. Removing a team member ends their access at once but does not delete the work they created.',
        ],
      },
    ],
  },
  {
    id: 'acceptable-use',
    title: 'Acceptable use',
    paragraphs: [
      'Use the service for lawful business purposes. We may suspend an account that puts the service or other customers at risk; when we can, we warn you first and give you time to fix the problem.',
    ],
    points: [
      'Do not try to get into systems or data that are not yours.',
      'Do not upload malware, or content you have no right to use.',
      'Do not resell the service or send automated traffic that degrades it for others.',
      'Do not use the service to send unsolicited bulk messages.',
    ],
  },
  {
    id: 'billing',
    title: 'Plans, billing and refunds',
    paragraphs: [
      'Paid plans are billed in advance, monthly or yearly, to the payment method on your account. Prices are shown before you confirm and exclude taxes unless we say otherwise.',
    ],
    subsections: [
      {
        title: 'Renewals and cancellation',
        paragraphs: [
          'Plans renew automatically at the end of each period. Cancel before the renewal date and your plan stays active until the period ends; we do not charge you again.',
        ],
      },
      {
        title: 'Refunds',
        paragraphs: [
          'If you cancel a yearly plan within 14 days of the first payment, we refund it in full. After that, payments are not refunded except where the law requires it.',
        ],
      },
      {
        title: 'Price changes',
        paragraphs: [
          'We give at least 30 days’ notice by email before a price change takes effect. The new price applies from your next renewal.',
        ],
      },
    ],
  },
  {
    id: 'your-content',
    title: 'Your content and data',
    paragraphs: [
      'Everything you put into the service stays yours. You give us permission to store, process and display it only as needed to run the service for you.',
      'You can export your data at any time. When you close your account we delete your content within 30 days, apart from records we must keep by law, such as invoices.',
    ],
  },
  {
    id: 'availability',
    title: 'Availability and changes',
    paragraphs: [
      'We work to keep the service available around the clock, but we do not promise it will never be interrupted. We announce planned maintenance in advance whenever it may affect you.',
      'We add, change and occasionally remove features. If a change materially reduces what your plan includes, we tell you at least 30 days ahead so you can decide whether to stay.',
    ],
  },
  {
    id: 'liability',
    title: 'Warranties and liability',
    paragraphs: [
      'The service is provided as it is. To the extent the law allows, we exclude warranties that are not written in these terms.',
      'Our total liability for any claim connected with the service is limited to the amount you paid us in the 12 months before the claim arose. Neither of us is liable for indirect losses such as lost profit. Nothing here limits liability that cannot be limited by law.',
    ],
  },
  {
    id: 'termination',
    title: 'Ending the agreement',
    paragraphs: [
      'You can stop using the service and close your account whenever you like. We may end the agreement if you seriously or repeatedly break these terms, or if we stop offering the service; in the second case we give at least 90 days’ notice and refund any period you have paid for but not used.',
    ],
  },
  {
    id: 'changes',
    title: 'Changes to these terms',
    paragraphs: [
      'We may update these terms as the service and the law change. For anything significant we email the account owner at least 30 days before the new terms apply. Using the service after that date means you accept them.',
    ],
  },
  {
    id: 'contact',
    title: 'Contact',
    paragraphs: [
      'Questions about these terms are welcome. Write to the support address shown in your account, and include your workspace name so we can find you quickly.',
    ],
  },
]
