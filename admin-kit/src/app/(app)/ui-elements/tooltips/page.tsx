import { Copy, Download, Printer, RefreshCw, Trash2 } from 'lucide-react'
import type { Metadata } from 'next'

import { DemoCard, DemoGrid } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import { Button, IconButton } from '@/components/ui/button'
import { Tooltip, TooltipTrigger } from '@/components/ui/tooltip'

export const metadata: Metadata = { title: 'Tooltips' }

const placements = ['top', 'bottom', 'start', 'end'] as const

const toolbar = [
  { label: 'Copy order link', icon: Copy },
  { label: 'Download order as PDF', icon: Download },
  { label: 'Print packing slip', icon: Printer },
  { label: 'Refresh order status', icon: RefreshCw },
] as const

export default function TooltipsPage() {
  return (
    <Page>
      <PageHeader title="Tooltips">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>UI elements</Breadcrumb>
          <Breadcrumb>Tooltips</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <DemoGrid>
          <DemoCard
            title="Basic"
            description="Shown on hover and on keyboard focus; Escape hides it."
          >
            <TooltipTrigger>
              <Button variant="secondary">Hover or focus me</Button>
              <Tooltip>Opens the order in a new panel</Tooltip>
            </TooltipTrigger>
          </DemoCard>

          <DemoCard
            title="Placement"
            description="Four sides; the tooltip flips when there is no room."
          >
            <div className="flex flex-wrap items-center gap-3">
              {placements.map((placement) => (
                <TooltipTrigger key={placement}>
                  <Button variant="secondary" size="sm" className="capitalize">
                    {placement}
                  </Button>
                  <Tooltip placement={placement}>Placed at {placement}</Tooltip>
                </TooltipTrigger>
              ))}
            </div>
          </DemoCard>

          <DemoCard
            title="Icon buttons"
            description="The tooltip repeats the button’s name for sighted mouse users."
          >
            <div className="flex flex-wrap items-center gap-1.5">
              {toolbar.map(({ label, icon: Icon }) => (
                <TooltipTrigger key={label}>
                  <IconButton aria-label={label}>
                    <Icon strokeWidth={1.5} />
                  </IconButton>
                  <Tooltip>{label}</Tooltip>
                </TooltipTrigger>
              ))}
              <TooltipTrigger>
                <IconButton variant="danger-secondary" aria-label="Delete order 10482">
                  <Trash2 strokeWidth={1.5} />
                </IconButton>
                <Tooltip>Delete order 10482</Tooltip>
              </TooltipTrigger>
            </div>
          </DemoCard>

          <DemoCard
            title="Delay"
            description="Instant, the default delay, and a slow one for dense toolbars."
          >
            <div className="flex flex-wrap items-center gap-3">
              <TooltipTrigger delay={0} closeDelay={0}>
                <Button variant="secondary" size="sm">
                  Instant
                </Button>
                <Tooltip>Shown without a delay</Tooltip>
              </TooltipTrigger>
              <TooltipTrigger>
                <Button variant="secondary" size="sm">
                  Default
                </Button>
                <Tooltip>Shown after the default delay</Tooltip>
              </TooltipTrigger>
              <TooltipTrigger delay={1500}>
                <Button variant="secondary" size="sm">
                  Slow
                </Button>
                <Tooltip>Shown after 1.5 seconds</Tooltip>
              </TooltipTrigger>
            </div>
          </DemoCard>

          <DemoCard
            title="Long text"
            description="Keep tooltips short. When they are not, the text wraps."
          >
            <TooltipTrigger>
              <Button variant="secondary">Why is this order on hold?</Button>
              <Tooltip className="max-w-64">
                The billing address does not match the card, so the payment is waiting for a manual
                review by the finance team.
              </Tooltip>
            </TooltipTrigger>
          </DemoCard>

          <DemoCard
            title="Disabled"
            description="With isDisabled on the trigger the tooltip never opens."
          >
            <TooltipTrigger isDisabled>
              <Button variant="secondary">No tooltip here</Button>
              <Tooltip>You should not see this</Tooltip>
            </TooltipTrigger>
          </DemoCard>
        </DemoGrid>
      </PageContent>
    </Page>
  )
}
