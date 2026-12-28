import { CreditCard, ShieldCheck, UserRound, UsersRound } from 'lucide-react'
import type { Metadata } from 'next'

import { DemoCard, DemoGrid } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { Tab, TabList, TabPanel, Tabs } from '@/components/ui/tabs'

export const metadata: Metadata = { title: 'Tabs' }

const sections = [
  {
    id: 'overview',
    label: 'Overview',
    text: 'A summary of the account: plan, renewal date and the people who manage it.',
  },
  {
    id: 'activity',
    label: 'Activity',
    text: 'Everything that happened on the account in the last ninety days, newest first.',
  },
  {
    id: 'files',
    label: 'Files',
    text: 'Contracts, statements and other documents shared with this customer.',
  },
] as const

const settings = [
  {
    id: 'profile',
    label: 'Profile',
    icon: UserRound,
    text: 'Your name, photo and the language used in emails.',
  },
  {
    id: 'security',
    label: 'Security',
    icon: ShieldCheck,
    text: 'Password, two-step sign-in and active sessions.',
  },
  {
    id: 'billing',
    label: 'Billing',
    icon: CreditCard,
    text: 'Plan, payment method and past invoices.',
  },
  {
    id: 'members',
    label: 'Members',
    icon: UsersRound,
    text: 'Who can sign in and what each person can do.',
  },
] as const

const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const panelText = 'text-sm leading-5 text-fg-muted'

export default function TabsPage() {
  return (
    <Page>
      <PageHeader title="Tabs">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>UI elements</Breadcrumb>
          <Breadcrumb>Tabs</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <DemoGrid>
          <DemoCard
            title="Underline"
            description="For page-level sections. Arrow keys move between tabs."
          >
            <Tabs>
              <TabList aria-label="Account sections">
                {sections.map((section) => (
                  <Tab key={section.id} id={section.id}>
                    {section.label}
                  </Tab>
                ))}
              </TabList>
              {sections.map((section) => (
                <TabPanel key={section.id} id={section.id} className={panelText}>
                  {section.text}
                </TabPanel>
              ))}
            </Tabs>
          </DemoCard>

          <DemoCard title="Segmented" description="For switching views inside a card.">
            <Tabs variant="segmented" defaultSelectedKey="activity">
              <TabList aria-label="Account views">
                {sections.map((section) => (
                  <Tab key={section.id} id={section.id}>
                    {section.label}
                  </Tab>
                ))}
              </TabList>
              {sections.map((section) => (
                <TabPanel key={section.id} id={section.id} className={panelText}>
                  {section.text}
                </TabPanel>
              ))}
            </Tabs>
          </DemoCard>

          <DemoCard title="With icons" description="Icons are decorative; the label names the tab.">
            <Tabs>
              <TabList aria-label="Settings sections">
                {settings.map(({ id, label, icon: Icon }) => (
                  <Tab key={id} id={id}>
                    <Icon aria-hidden="true" strokeWidth={1.5} className="size-4" />
                    {label}
                  </Tab>
                ))}
              </TabList>
              {settings.map((section) => (
                <TabPanel key={section.id} id={section.id} className={panelText}>
                  {section.text}
                </TabPanel>
              ))}
            </Tabs>
          </DemoCard>

          <DemoCard title="Disabled tab" description="A disabled tab is skipped by the arrow keys.">
            <Tabs variant="segmented" disabledKeys={['files']}>
              <TabList aria-label="Account views with a disabled tab">
                {sections.map((section) => (
                  <Tab key={section.id} id={section.id}>
                    {section.label}
                  </Tab>
                ))}
              </TabList>
              {sections.map((section) => (
                <TabPanel key={section.id} id={section.id} className={panelText}>
                  {section.text}
                </TabPanel>
              ))}
            </Tabs>
          </DemoCard>

          <DemoCard
            title="Vertical, underline"
            description="A side list, as used on settings pages."
          >
            <Tabs orientation="vertical">
              <TabList aria-label="Settings, vertical">
                {settings.map((section) => (
                  <Tab key={section.id} id={section.id}>
                    {section.label}
                  </Tab>
                ))}
              </TabList>
              {settings.map((section) => (
                <TabPanel key={section.id} id={section.id} className={panelText}>
                  {section.text}
                </TabPanel>
              ))}
            </Tabs>
          </DemoCard>

          <DemoCard title="Vertical, segmented">
            <Tabs orientation="vertical" variant="segmented">
              <TabList aria-label="Settings, vertical segmented">
                {settings.map(({ id, label, icon: Icon }) => (
                  <Tab key={id} id={id}>
                    <Icon aria-hidden="true" strokeWidth={1.5} className="size-4" />
                    {label}
                  </Tab>
                ))}
              </TabList>
              {settings.map((section) => (
                <TabPanel key={section.id} id={section.id} className={panelText}>
                  {section.text}
                </TabPanel>
              ))}
            </Tabs>
          </DemoCard>

          <DemoCard
            title="Many tabs"
            description="When the tabs do not fit, the list scrolls sideways; the arrow keys bring the focused tab into view."
            className="md:col-span-2"
          >
            <Tabs defaultSelectedKey="March">
              <TabList aria-label="Months">
                {months.map((month) => (
                  <Tab key={month} id={month}>
                    {month}
                  </Tab>
                ))}
              </TabList>
              {months.map((month) => (
                <TabPanel key={month} id={month} className={panelText}>
                  Statement for {month}: all invoices issued and payments received during the month.
                </TabPanel>
              ))}
            </Tabs>
          </DemoCard>
        </DemoGrid>
      </PageContent>
    </Page>
  )
}
