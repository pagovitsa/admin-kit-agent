import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowRight,
  Bold,
  Copy,
  Download,
  Italic,
  KeyRound,
  Mail,
  Pencil,
  Plus,
  ScanFace,
  Trash2,
  Underline,
} from 'lucide-react'
import type { Metadata } from 'next'

import { DemoCard, DemoGrid, DemoLabel } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { Button, ButtonLink, IconButton, type ButtonVariants } from '@/components/ui/button'
import { ButtonGroup, SegmentedControl, SegmentedControlItem } from '@/components/ui/button-group'
import { SocialButton } from '@/components/ui/social-button'

export const metadata: Metadata = { title: 'Buttons' }

type Variant = NonNullable<ButtonVariants['variant']>
type Size = NonNullable<ButtonVariants['size']>

const variants: { variant: Variant; label: string }[] = [
  { variant: 'primary', label: 'Primary' },
  { variant: 'secondary', label: 'Secondary' },
  { variant: 'ghost', label: 'Ghost' },
  { variant: 'danger', label: 'Danger' },
  { variant: 'danger-secondary', label: 'Danger secondary' },
  { variant: 'success', label: 'Success' },
]

const sizes: Size[] = ['xs', 'sm', 'md', 'lg', 'xl', '2xl']

export default function ButtonsPage() {
  return (
    <Page>
      <PageHeader title="Buttons">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>UI elements</Breadcrumb>
          <Breadcrumb>Buttons</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <DemoGrid>
          <DemoCard title="Variants" description="Six variants at the default size.">
            <div className="flex flex-wrap items-center gap-3">
              {variants.map(({ variant, label }) => (
                <Button key={variant} variant={variant}>
                  {label}
                </Button>
              ))}
            </div>
          </DemoCard>

          <DemoCard title="Sizes" description="28, 32, 36, 40, 44 and 48 pixels tall.">
            <div className="flex flex-wrap items-end gap-3">
              {sizes.map((size) => (
                <Button key={size} size={size}>
                  Size {size}
                </Button>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-end gap-3">
              {sizes.map((size) => (
                <Button key={size} size={size} variant="secondary">
                  Size {size}
                </Button>
              ))}
            </div>
          </DemoCard>

          <DemoCard
            title="With icons"
            description="Leading or trailing icon; the icon is decorative."
          >
            <div className="flex flex-wrap items-center gap-3">
              <Button>
                <Plus aria-hidden="true" strokeWidth={1.5} />
                New order
              </Button>
              <Button variant="secondary">
                <Download aria-hidden="true" strokeWidth={1.5} />
                Export CSV
              </Button>
              <Button variant="ghost">
                Continue
                <ArrowRight aria-hidden="true" strokeWidth={1.5} />
              </Button>
              <Button variant="danger" size="sm">
                <Trash2 aria-hidden="true" strokeWidth={1.5} />
                Delete draft
              </Button>
            </div>
          </DemoCard>

          <DemoCard
            title="Icon only"
            description="IconButton requires a name that says what it acts on."
          >
            <div className="flex flex-wrap items-end gap-3">
              {sizes.map((size) => (
                <IconButton
                  key={size}
                  size={size}
                  variant="secondary"
                  aria-label={`Edit sample, size ${size}`}
                >
                  <Pencil strokeWidth={1.5} />
                </IconButton>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <IconButton aria-label="Copy order number">
                <Copy strokeWidth={1.5} />
              </IconButton>
              <IconButton variant="primary" aria-label="Add line item">
                <Plus strokeWidth={1.5} />
              </IconButton>
              <IconButton variant="danger-secondary" aria-label="Delete line item">
                <Trash2 strokeWidth={1.5} />
              </IconButton>
              <IconButton variant="secondary" isDisabled aria-label="Download invoice (not ready)">
                <Download strokeWidth={1.5} />
              </IconButton>
              <IconButton variant="secondary" isPending aria-label="Downloading report">
                <Download strokeWidth={1.5} />
              </IconButton>
            </div>
          </DemoCard>

          <DemoCard title="Disabled" description="Every variant in its disabled state.">
            <div className="flex flex-wrap items-center gap-3">
              {variants.map(({ variant, label }) => (
                <Button key={variant} variant={variant} isDisabled>
                  {label}
                </Button>
              ))}
            </div>
          </DemoCard>

          <DemoCard
            title="Pending"
            description="While a request runs the button shows a spinner and ignores repeat presses."
          >
            <div className="flex flex-wrap items-center gap-3">
              <Button isPending>Saving…</Button>
              <Button variant="secondary" isPending>
                Exporting…
              </Button>
              <Button variant="danger" isPending>
                Deleting…
              </Button>
              <Button variant="success" size="sm" isPending>
                Approving…
              </Button>
            </div>
          </DemoCard>

          <DemoCard title="Links" description="ButtonLink for anything that changes the URL.">
            <div className="flex flex-wrap items-center gap-3">
              <ButtonLink href="/ui-elements/cards">Open cards</ButtonLink>
              <ButtonLink href="/ui-elements/badges" variant="secondary">
                Open badges
              </ButtonLink>
              <ButtonLink href="/ui-elements/tabs" variant="ghost">
                Open tabs
                <ArrowRight aria-hidden="true" strokeWidth={1.5} />
              </ButtonLink>
            </div>
          </DemoCard>

          <DemoCard
            title="Long label"
            description="Labels stay on one line; a full-width button fills its container."
          >
            <div className="max-w-xs space-y-3">
              <Button className="w-full">Create workspace</Button>
              <Button variant="secondary" className="w-full">
                <span className="min-w-0 truncate">
                  Send the monthly statement to every account owner
                </span>
              </Button>
            </div>
          </DemoCard>

          <DemoCard title="Button group" description="Related actions joined into one control.">
            <div className="flex flex-wrap items-center gap-4">
              <ButtonGroup aria-label="Order actions">
                <Button variant="secondary">Approve</Button>
                <Button variant="secondary">Hold</Button>
                <Button variant="secondary">Reject</Button>
              </ButtonGroup>
              <ButtonGroup aria-label="Text style">
                <IconButton variant="secondary" aria-label="Bold">
                  <Bold strokeWidth={1.5} />
                </IconButton>
                <IconButton variant="secondary" aria-label="Italic">
                  <Italic strokeWidth={1.5} />
                </IconButton>
                <IconButton variant="secondary" aria-label="Underline">
                  <Underline strokeWidth={1.5} />
                </IconButton>
              </ButtonGroup>
              <ButtonGroup aria-label="Unavailable actions" isDisabled>
                <Button variant="secondary" isDisabled>
                  Merge
                </Button>
                <Button variant="secondary" isDisabled>
                  Split
                </Button>
              </ButtonGroup>
            </div>
          </DemoCard>

          <DemoCard
            title="Segmented control"
            description="Pick one view out of a few. One option is always selected."
          >
            <DemoLabel>Single choice</DemoLabel>
            <SegmentedControl aria-label="Reporting period" defaultSelectedKeys={['week']}>
              <SegmentedControlItem id="day">Day</SegmentedControlItem>
              <SegmentedControlItem id="week">Week</SegmentedControlItem>
              <SegmentedControlItem id="month">Month</SegmentedControlItem>
              <SegmentedControlItem id="year" isDisabled>
                Year
              </SegmentedControlItem>
            </SegmentedControl>
            <DemoLabel className="mt-5">Independent toggles</DemoLabel>
            <SegmentedControl
              aria-label="Text alignment"
              selectionMode="multiple"
              disallowEmptySelection={false}
              defaultSelectedKeys={['left']}
            >
              <SegmentedControlItem id="left" aria-label="Align left">
                <AlignLeft aria-hidden="true" strokeWidth={1.5} className="size-4" />
              </SegmentedControlItem>
              <SegmentedControlItem id="center" aria-label="Align centre">
                <AlignCenter aria-hidden="true" strokeWidth={1.5} className="size-4" />
              </SegmentedControlItem>
              <SegmentedControlItem id="right" aria-label="Align right">
                <AlignRight aria-hidden="true" strokeWidth={1.5} className="size-4" />
              </SegmentedControlItem>
            </SegmentedControl>
          </DemoCard>

          <DemoCard
            title="Social sign-in"
            description="Outline buttons for third-party sign-in. The app supplies the provider mark."
            className="md:col-span-2"
          >
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <SocialButton
                provider="single sign-on"
                icon={<KeyRound aria-hidden="true" strokeWidth={1.5} />}
              />
              <SocialButton
                provider="a passkey"
                icon={<ScanFace aria-hidden="true" strokeWidth={1.5} />}
              />
              <SocialButton provider="email" icon={<Mail aria-hidden="true" strokeWidth={1.5} />}>
                Email me a sign-in link
              </SocialButton>
              <SocialButton
                provider="single sign-on"
                icon={<KeyRound aria-hidden="true" strokeWidth={1.5} />}
                isDisabled
              >
                SSO is not set up
              </SocialButton>
            </div>
          </DemoCard>
        </DemoGrid>
      </PageContent>
    </Page>
  )
}
