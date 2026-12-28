import { Bell, CircleHelp, SlidersHorizontal } from 'lucide-react'
import type { Metadata } from 'next'

import { DemoCard, DemoGrid } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { Button, IconButton } from '@/components/ui/button'
import { Checkbox, CheckboxGroup } from '@/components/ui/checkbox'
import { Popover, PopoverArrow, PopoverDialog, PopoverTrigger } from '@/components/ui/popover'
import { Switch } from '@/components/ui/switch'

export const metadata: Metadata = { title: 'Popovers' }

const placements = ['top', 'bottom', 'start', 'end'] as const

export default function PopoversPage() {
  return (
    <Page>
      <PageHeader title="Popovers">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>UI elements</Breadcrumb>
          <Breadcrumb>Popovers</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <DemoGrid>
          <DemoCard
            title="Basic"
            description="Closes on Escape or a press outside and returns focus to the trigger."
          >
            <PopoverTrigger>
              <Button variant="secondary">What is a seat?</Button>
              <Popover placement="bottom start">
                <PopoverDialog aria-label="About seats" className="max-w-72 p-4">
                  <p className="text-sm leading-5 font-semibold text-fg">Seats</p>
                  <p className="mt-1 text-sm leading-5 text-fg-muted">
                    A seat is one member who can sign in. Viewers are free and do not use a seat.
                  </p>
                </PopoverDialog>
              </Popover>
            </PopoverTrigger>
          </DemoCard>

          <DemoCard
            title="With an arrow"
            description="The arrow points at the trigger and follows the popover when it flips."
          >
            <PopoverTrigger>
              <IconButton variant="secondary" aria-label="Help with tax numbers">
                <CircleHelp strokeWidth={1.5} />
              </IconButton>
              <Popover offset={12} placement="top">
                <PopoverArrow />
                <PopoverDialog aria-label="Help with tax numbers" className="max-w-64 p-4">
                  <p className="text-sm leading-5 text-fg-muted">
                    Enter the number exactly as it appears on your registration certificate,
                    including the country prefix.
                  </p>
                </PopoverDialog>
              </Popover>
            </PopoverTrigger>
          </DemoCard>

          <DemoCard
            title="Placement"
            description="Four sides; each flips when it would leave the screen."
          >
            <div className="flex flex-wrap items-center gap-3">
              {placements.map((placement) => (
                <PopoverTrigger key={placement}>
                  <Button variant="secondary" size="sm" className="capitalize">
                    {placement}
                  </Button>
                  <Popover offset={12} placement={placement}>
                    <PopoverArrow />
                    <PopoverDialog aria-label={`Popover placed at ${placement}`} className="p-3">
                      <p className="text-sm leading-5 text-fg-muted">Placed at {placement}.</p>
                    </PopoverDialog>
                  </Popover>
                </PopoverTrigger>
              ))}
            </div>
          </DemoCard>

          <DemoCard
            title="With controls"
            description="A filter popover: focus moves inside and Tab cycles through the controls."
          >
            <PopoverTrigger>
              <Button variant="secondary">
                <SlidersHorizontal aria-hidden="true" strokeWidth={1.5} />
                Filters
              </Button>
              <Popover placement="bottom start">
                <PopoverDialog aria-label="Order filters" className="w-64 space-y-4 p-4">
                  <CheckboxGroup label="Status" defaultValue={['open', 'shipped']}>
                    <Checkbox value="open" size="sm">
                      Open
                    </Checkbox>
                    <Checkbox value="shipped" size="sm">
                      Shipped
                    </Checkbox>
                    <Checkbox value="returned" size="sm">
                      Returned
                    </Checkbox>
                  </CheckboxGroup>
                  <Switch size="sm" defaultSelected>
                    Only my orders
                  </Switch>
                  <div className="flex justify-end">
                    <Button size="sm" slot="close">
                      Apply filters
                    </Button>
                  </div>
                </PopoverDialog>
              </Popover>
            </PopoverTrigger>
          </DemoCard>

          <DemoCard
            title="Panel"
            description="The larger surface used by header popovers such as notifications."
          >
            <PopoverTrigger>
              <IconButton variant="secondary" aria-label="Open notifications example">
                <Bell strokeWidth={1.5} />
              </IconButton>
              <Popover variant="panel" placement="bottom start">
                <PopoverDialog aria-label="Notifications" className="w-80 max-w-full">
                  <p className="border-b border-line-overlay px-4 py-3 text-sm leading-5 font-semibold text-fg">
                    Notifications
                  </p>
                  <ul className="divide-y divide-line-overlay">
                    {[
                      { title: 'Payout sent', text: 'The March payout is on its way.' },
                      { title: 'Low stock', text: 'Oak desk, 140 cm has 4 units left.' },
                      { title: 'New member', text: 'Hana Kobayashi joined Finance.' },
                    ].map((item) => (
                      <li key={item.title} className="px-4 py-3">
                        <p className="text-sm leading-5 font-medium text-fg">{item.title}</p>
                        <p className="text-xs leading-4 text-fg-subtle">{item.text}</p>
                      </li>
                    ))}
                  </ul>
                </PopoverDialog>
              </Popover>
            </PopoverTrigger>
          </DemoCard>

          <DemoCard
            title="Long content"
            description="The popover is limited to the space on screen and scrolls inside."
          >
            <PopoverTrigger>
              <Button variant="secondary">Show the change log</Button>
              <Popover placement="bottom start">
                <PopoverDialog aria-label="Change log" className="max-w-80 p-4">
                  <ol className="space-y-3">
                    {Array.from({ length: 18 }, (_, index) => (
                      <li key={index} className="text-sm leading-5 text-fg-muted">
                        <span className="font-medium text-fg tabular-nums">
                          Version 4.{18 - index}
                        </span>
                        {' — '}improved the speed of exports and fixed rounding in multi-currency
                        totals.
                      </li>
                    ))}
                  </ol>
                </PopoverDialog>
              </Popover>
            </PopoverTrigger>
          </DemoCard>
        </DemoGrid>
      </PageContent>
    </Page>
  )
}
