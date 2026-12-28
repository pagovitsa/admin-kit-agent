import {
  CalendarDays,
  ChartPie,
  Component,
  Files,
  LayoutDashboard,
  ListChecks,
  LockKeyhole,
  Mail,
  MessageSquare,
  ReceiptText,
  SquarePen,
  Table2,
  User,
  Users,
  type LucideIcon,
} from 'lucide-react'

export interface NavChild {
  label: string
  href: string
}

/** Top-level entry that is itself a page. */
export interface NavLinkItem {
  label: string
  icon: LucideIcon
  href: string
}

/** Top-level entry that only groups child pages; it always has at least one child. */
export interface NavGroupItem {
  label: string
  icon: LucideIcon
  children: [NavChild, ...NavChild[]]
}

export type NavItem = NavLinkItem | NavGroupItem

export interface NavSection {
  label: string
  items: NavItem[]
}

/** One reachable page, flattened out of the tree (command palette, search). */
export interface NavEntry {
  /** Unique: the href. */
  id: string
  label: string
  href: string
  section: string
  /** Label of the group the page belongs to, when it is a child. */
  parent?: string
  icon: LucideIcon
}

const UI_ELEMENTS = [
  'Accordion',
  'Alerts',
  'Avatars',
  'Badges',
  'Breadcrumbs',
  'Buttons',
  'Cards',
  'Carousel',
  'Dialogs',
  'Dropdowns',
  'Pagination',
  'Popovers',
  'Progress',
  'Tabs',
  'Tooltips',
] as const

function uiElement(label: string): NavChild {
  return { label, href: `/ui-elements/${label.toLowerCase().replaceAll(' ', '-')}` }
}

const [firstUiElement, ...otherUiElements] = UI_ELEMENTS

export const navigation: NavSection[] = [
  {
    label: 'Main menu',
    items: [
      {
        label: 'Dashboard',
        icon: LayoutDashboard,
        children: [
          { label: 'E-commerce', href: '/' },
          { label: 'Analytics', href: '/analytics' },
          { label: 'Marketing', href: '/marketing' },
          { label: 'CRM', href: '/crm' },
          { label: 'Stocks', href: '/stocks' },
          { label: 'AI', href: '/ai' },
          { label: 'SaaS', href: '/saas' },
        ],
      },
      { label: 'Calendar', icon: CalendarDays, href: '/calendar' },
      { label: 'Profile', icon: User, href: '/profile' },
      { label: 'Manage Team', icon: Users, href: '/manage-team' },
      {
        label: 'Task',
        icon: ListChecks,
        children: [
          { label: 'List', href: '/task/list' },
          { label: 'Kanban', href: '/task/kanban' },
        ],
      },
      {
        label: 'Forms',
        icon: SquarePen,
        children: [
          { label: 'Form Elements', href: '/form-elements' },
          { label: 'Form Layouts', href: '/form-layouts' },
        ],
      },
      {
        label: 'Tables',
        icon: Table2,
        children: [
          { label: 'Basic Tables', href: '/tables/basic-tables' },
          { label: 'Data Tables', href: '/tables/data-tables' },
        ],
      },
      {
        label: 'Pages',
        icon: Files,
        children: [
          { label: 'Billing and Plan', href: '/billing-and-plan' },
          { label: 'Connected Apps', href: '/connected-apps' },
          { label: 'File Manager', href: '/file-manager' },
          { label: 'Pricing Tables', href: '/pricing-tables' },
          { label: 'Teams', href: '/teams' },
          { label: 'Error Page', href: '/error-page' },
          { label: 'Mail Success', href: '/mail-success' },
          { label: 'Terms & Conditions', href: '/terms-and-conditions' },
          { label: 'Coming Soon', href: '/coming-soon' },
          { label: 'Maintenance', href: '/maintenance' },
        ],
      },
    ],
  },
  {
    label: 'Support',
    items: [
      { label: 'Chats', icon: MessageSquare, href: '/chats' },
      { label: 'Email', icon: Mail, href: '/email' },
      {
        label: 'Invoice',
        icon: ReceiptText,
        children: [
          { label: 'Payment', href: '/invoice/payment' },
          { label: 'Business', href: '/invoice/business' },
        ],
      },
    ],
  },
  {
    label: 'Others',
    items: [
      {
        label: 'Charts',
        icon: ChartPie,
        children: [
          { label: 'Line', href: '/charts/line-charts' },
          { label: 'Bar', href: '/charts/bar-charts' },
          { label: 'Pie', href: '/charts/pie-charts' },
        ],
      },
      {
        label: 'Authentication',
        icon: LockKeyhole,
        children: [
          { label: 'Sign In', href: '/auth/sign-in' },
          { label: 'Sign Up', href: '/auth/sign-up' },
          { label: 'Reset Password', href: '/auth/reset-password' },
          { label: 'Two-Step Verification', href: '/auth/two-step-verification' },
        ],
      },
      {
        label: 'UI Elements',
        icon: Component,
        children: [uiElement(firstUiElement), ...otherUiElements.map(uiElement)],
      },
    ],
  },
]

/**
 * Routes that deliberately have no entry of their own in the sidebar or in ⌘K, each with its reason.
 *
 * Every `page.tsx` makes an explicit choice: it is either listed in `navigation` above (one entry
 * puts it in the sidebar and in the ⌘K palette, which is built from the same tree), or it is listed
 * here. A route in neither place is a mistake.
 */
export const unlistedRoutes: readonly string[] = [
  '/invoice', // redirects to /invoice/payment
  '/task', // redirects to /task/list
  '/profile/account', // tab of /profile, reached through the Profile entry
  '/profile/notifications', // tab of /profile
  '/profile/security', // tab of /profile
]

export function isNavGroup(item: NavItem): item is NavGroupItem {
  return 'children' in item
}

/** Where a top-level item leads: its own page, or the first page of its group. */
export function getItemHref(item: NavItem): string {
  return isNavGroup(item) ? item.children[0].href : item.href
}

/** "/" matches exactly; any other href matches itself and everything below it on a path boundary. */
export function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

/** True when the item's own page or one of its children is the current route. */
export function isItemActive(pathname: string, item: NavItem): boolean {
  return isNavGroup(item)
    ? item.children.some((child) => isActive(pathname, child.href))
    : isActive(pathname, item.href)
}

/** Every page in the tree as a flat list, in menu order. */
export function flattenNavigation(sections: NavSection[] = navigation): NavEntry[] {
  return sections.flatMap((section) =>
    section.items.flatMap((item): NavEntry[] =>
      isNavGroup(item)
        ? item.children.map((child) => ({
            id: child.href,
            label: child.label,
            href: child.href,
            section: section.label,
            parent: item.label,
            icon: item.icon,
          }))
        : [
            {
              id: item.href,
              label: item.label,
              href: item.href,
              section: section.label,
              icon: item.icon,
            },
          ],
    ),
  )
}
