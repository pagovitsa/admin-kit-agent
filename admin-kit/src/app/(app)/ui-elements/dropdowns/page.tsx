import {
  Archive,
  ChevronDown,
  Copy,
  Ellipsis,
  FileDown,
  LogOut,
  Pencil,
  Settings,
  Share2,
  Trash2,
  UserRound,
} from 'lucide-react'
import type { Metadata } from 'next'

import { DemoCard, DemoGrid } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { Button, IconButton } from '@/components/ui/button'
import { Menu, MenuItem, MenuSection, MenuSeparator, MenuTrigger } from '@/components/ui/menu'

export const metadata: Metadata = { title: 'Dropdowns' }

const icon = { 'aria-hidden': true, strokeWidth: 1.5 } as const

const placements = [
  { placement: 'bottom start', label: 'Bottom start' },
  { placement: 'bottom end', label: 'Bottom end' },
  { placement: 'top start', label: 'Top start' },
  { placement: 'end top', label: 'Side' },
] as const

export default function DropdownsPage() {
  return (
    <Page>
      <PageHeader title="Dropdowns">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>UI elements</Breadcrumb>
          <Breadcrumb>Dropdowns</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <DemoGrid>
          <DemoCard
            title="Basic menu"
            description="Arrow keys move, typing jumps to an item, Escape closes."
          >
            <MenuTrigger>
              <Button variant="secondary">
                Actions
                <ChevronDown aria-hidden="true" strokeWidth={1.5} />
              </Button>
              <Menu placement="bottom start">
                <MenuItem>Rename</MenuItem>
                <MenuItem>Duplicate</MenuItem>
                <MenuItem>Move to folder</MenuItem>
                <MenuItem>Archive</MenuItem>
              </Menu>
            </MenuTrigger>
          </DemoCard>

          <DemoCard
            title="Icons and shortcuts"
            description="Leading icons, shortcut hints and a destructive item after a separator."
          >
            <MenuTrigger>
              <Button variant="secondary">
                Edit report
                <ChevronDown aria-hidden="true" strokeWidth={1.5} />
              </Button>
              <Menu placement="bottom start" popoverClassName="min-w-56">
                <MenuItem icon={<Pencil {...icon} />} shortcut="⌘E">
                  Rename
                </MenuItem>
                <MenuItem icon={<Copy {...icon} />} shortcut="⌘D">
                  Duplicate
                </MenuItem>
                <MenuItem icon={<Share2 {...icon} />}>Share</MenuItem>
                <MenuItem icon={<Archive {...icon} />} isDisabled>
                  Archive (owner only)
                </MenuItem>
                <MenuSeparator />
                <MenuItem icon={<Trash2 {...icon} />} tone="danger" shortcut="⌫">
                  Delete report
                </MenuItem>
              </Menu>
            </MenuTrigger>
          </DemoCard>

          <DemoCard title="Sections" description="Related items grouped under headings.">
            <MenuTrigger>
              <Button variant="secondary">
                Imani Okafor
                <ChevronDown aria-hidden="true" strokeWidth={1.5} />
              </Button>
              <Menu placement="bottom start" popoverClassName="min-w-56">
                <MenuSection title="Account">
                  <MenuItem icon={<UserRound {...icon} />}>Profile</MenuItem>
                  <MenuItem icon={<Settings {...icon} />}>Preferences</MenuItem>
                </MenuSection>
                <MenuSection title="Data">
                  <MenuItem icon={<FileDown {...icon} />}>Export my data</MenuItem>
                </MenuSection>
                <MenuSeparator />
                <MenuItem icon={<LogOut {...icon} />}>Sign out</MenuItem>
              </Menu>
            </MenuTrigger>
          </DemoCard>

          <DemoCard
            title="Row actions"
            description="An icon button named after the row it acts on."
          >
            <ul className="divide-y divide-line-subtle">
              {['Invoice 3041', 'Invoice 3042', 'Invoice 3043'].map((invoice) => (
                <li key={invoice} className="flex items-center justify-between gap-3 py-2">
                  <span className="min-w-0 truncate text-sm leading-5 font-medium text-fg">
                    {invoice}
                  </span>
                  <MenuTrigger>
                    <IconButton size="xs" aria-label={`Actions for ${invoice}`}>
                      <Ellipsis strokeWidth={1.5} />
                    </IconButton>
                    <Menu>
                      <MenuItem>View</MenuItem>
                      <MenuItem>Download PDF</MenuItem>
                      <MenuSeparator />
                      <MenuItem tone="danger">Void {invoice.toLowerCase()}</MenuItem>
                    </Menu>
                  </MenuTrigger>
                </li>
              ))}
            </ul>
          </DemoCard>

          <DemoCard title="Links" description="Items with an href navigate on the client.">
            <MenuTrigger>
              <Button variant="secondary">
                Go to
                <ChevronDown aria-hidden="true" strokeWidth={1.5} />
              </Button>
              <Menu placement="bottom start">
                <MenuItem href="/ui-elements/buttons">Buttons</MenuItem>
                <MenuItem href="/ui-elements/dialogs">Dialogs</MenuItem>
                <MenuItem href="/tables/data-tables">Data tables</MenuItem>
              </Menu>
            </MenuTrigger>
          </DemoCard>

          <DemoCard
            title="Placement"
            description="The menu flips when there is no room on the chosen side."
          >
            <div className="flex flex-wrap items-center gap-3">
              {placements.map(({ placement, label }) => (
                <MenuTrigger key={placement}>
                  <Button variant="secondary" size="sm">
                    {label}
                  </Button>
                  <Menu placement={placement}>
                    <MenuItem>First action</MenuItem>
                    <MenuItem>Second action</MenuItem>
                    <MenuItem>Third action</MenuItem>
                  </Menu>
                </MenuTrigger>
              ))}
            </div>
          </DemoCard>

          <DemoCard
            title="Long content"
            description="Long labels truncate and long lists scroll inside the menu."
          >
            <MenuTrigger>
              <Button variant="secondary">
                Assign to warehouse
                <ChevronDown aria-hidden="true" strokeWidth={1.5} />
              </Button>
              <Menu placement="bottom start" popoverClassName="max-w-72">
                <MenuItem>Rotterdam central distribution centre, building C, dock 14</MenuItem>
                {Array.from({ length: 24 }, (_, index) => (
                  <MenuItem key={index}>Regional depot {index + 1}</MenuItem>
                ))}
              </Menu>
            </MenuTrigger>
          </DemoCard>

          <DemoCard title="Disabled trigger" description="A disabled trigger cannot open its menu.">
            <MenuTrigger>
              <Button variant="secondary" isDisabled>
                Bulk actions
                <ChevronDown aria-hidden="true" strokeWidth={1.5} />
              </Button>
              <Menu>
                <MenuItem>Export selection</MenuItem>
              </Menu>
            </MenuTrigger>
          </DemoCard>
        </DemoGrid>
      </PageContent>
    </Page>
  )
}
