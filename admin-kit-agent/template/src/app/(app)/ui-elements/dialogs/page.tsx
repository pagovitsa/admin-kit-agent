import type { Metadata } from 'next'

import { DemoCard, DemoGrid } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

import { ConfirmationDemos, FormDialogDemo } from './_components/dialog-demos'

export const metadata: Metadata = { title: 'Dialogs' }

const sizes = [
  { size: 'sm', label: 'Small' },
  { size: 'md', label: 'Medium' },
  { size: 'lg', label: 'Large' },
] as const

const sides = [
  { side: 'right', label: 'Right', title: 'Order details' },
  { side: 'left', label: 'Left', title: 'Navigation' },
  { side: 'bottom', label: 'Bottom', title: 'Share report' },
] as const

const terms = [
  'Workspaces are billed monthly, on the day the plan started. Seats added part-way through a month are charged for the remaining days only.',
  'Exports contain the data your role is allowed to read. Administrators can export everything, including archived records.',
  'Deleted records stay in the bin for thirty days. After that they are removed from backups within the next backup cycle.',
  'Members who leave the company should be removed rather than disabled, so that their seat is released at the next renewal.',
  'API keys inherit the permissions of the member who created them. Rotate a key whenever that member changes role.',
  'Scheduled reports are sent in the workspace time zone. Changing the time zone moves every schedule with it.',
  'Support replies within one working day on the standard plan and within four hours on the extended plan.',
  'We announce breaking changes to the API at least ninety days ahead, by email to every administrator.',
]

export default function DialogsPage() {
  return (
    <Page>
      <PageHeader title="Dialogs">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>UI elements</Breadcrumb>
          <Breadcrumb>Dialogs</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <DemoGrid>
          <DemoCard
            title="Sizes"
            description="Three widths. Escape, the close button or a press on the backdrop closes them."
          >
            <div className="flex flex-wrap items-center gap-3">
              {sizes.map(({ size, label }) => (
                <DialogTrigger key={size}>
                  <Button variant="secondary">{label}</Button>
                  <Dialog size={size}>
                    <DialogHeader>
                      <div className="min-w-0">
                        <DialogTitle>{label} dialog</DialogTitle>
                        <DialogDescription>
                          Focus stays inside until the dialog closes.
                        </DialogDescription>
                      </div>
                      <DialogClose aria-label={`Close ${label.toLowerCase()} dialog`} />
                    </DialogHeader>
                    <DialogBody>
                      Use the small size for short questions, medium for forms with a few fields and
                      large when the content needs room, such as a preview or a comparison.
                    </DialogBody>
                    <DialogFooter>
                      <Button variant="secondary" slot="close">
                        Cancel
                      </Button>
                      <Button slot="close">Done</Button>
                    </DialogFooter>
                  </Dialog>
                </DialogTrigger>
              ))}
            </div>
          </DemoCard>

          <DemoCard
            title="Confirmation"
            description="Alert dialogs start on Cancel, ignore backdrop presses and show progress while the action runs."
          >
            <ConfirmationDemos />
          </DemoCard>

          <DemoCard
            title="With a form"
            description="Submitting with an empty or invalid email focuses the field and keeps the dialog open."
          >
            <FormDialogDemo />
          </DemoCard>

          <DemoCard
            title="Long content"
            description="The body scrolls; header and footer stay in place."
          >
            <DialogTrigger>
              <Button variant="secondary">Read the workspace terms</Button>
              <Dialog>
                <DialogHeader>
                  <DialogTitle>Workspace terms</DialogTitle>
                  <DialogClose aria-label="Close workspace terms" />
                </DialogHeader>
                <DialogBody className="space-y-4">
                  {terms.concat(terms).map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </DialogBody>
                <DialogFooter>
                  <Button variant="secondary" slot="close">
                    Decline
                  </Button>
                  <Button slot="close">Accept terms</Button>
                </DialogFooter>
              </Dialog>
            </DialogTrigger>
          </DemoCard>

          <DemoCard
            title="Must choose"
            description="With isDismissable off, the backdrop does not close the dialog; the buttons and Escape still do."
          >
            <DialogTrigger>
              <Button variant="secondary">Review unsaved changes</Button>
              <Dialog size="sm" isDismissable={false}>
                <DialogHeader>
                  <DialogTitle>Leave without saving?</DialogTitle>
                </DialogHeader>
                <DialogBody>You changed the delivery address and two line items.</DialogBody>
                <DialogFooter>
                  <Button variant="secondary" slot="close">
                    Discard changes
                  </Button>
                  <Button slot="close">Keep editing</Button>
                </DialogFooter>
              </Dialog>
            </DialogTrigger>
          </DemoCard>

          <DemoCard
            title="Sheets"
            description="Panels that slide in from an edge, with the same focus rules as a dialog."
          >
            <div className="flex flex-wrap items-center gap-3">
              {sides.map(({ side, label, title }) => (
                <SheetTrigger key={side}>
                  <Button variant="secondary">{label}</Button>
                  <Sheet side={side}>
                    <SheetHeader>
                      <SheetTitle>{title}</SheetTitle>
                      <SheetClose aria-label={`Close ${title.toLowerCase()} panel`} />
                    </SheetHeader>
                    <SheetBody>
                      <p className="text-sm leading-5 text-fg-muted">
                        Sheets keep the page behind them in view, which helps when the content
                        relates to a row or a record the user just pressed.
                      </p>
                    </SheetBody>
                    <SheetFooter>
                      <Button variant="secondary" slot="close">
                        Close
                      </Button>
                      <Button slot="close">Save changes</Button>
                    </SheetFooter>
                  </Sheet>
                </SheetTrigger>
              ))}
            </div>
          </DemoCard>
        </DemoGrid>
      </PageContent>
    </Page>
  )
}
