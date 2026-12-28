import type { Metadata } from 'next'

import { DemoCard, DemoGrid } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'
import {
  Carousel,
  CarouselContent,
  CarouselDots,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { cn } from '@/lib/cn'

export const metadata: Metadata = { title: 'Carousel' }

const releases = [
  {
    id: 'filters',
    title: 'Saved filters',
    text: 'Keep the views you use every day one click away.',
    tone: 'bg-tone-brand-bg text-tone-brand-fg',
  },
  {
    id: 'exports',
    title: 'Scheduled exports',
    text: 'Send the ledger to finance every Monday morning.',
    tone: 'bg-tone-success-bg text-tone-success-fg',
  },
  {
    id: 'roles',
    title: 'Custom roles',
    text: 'Decide exactly who can refund, edit or only read.',
    tone: 'bg-tone-violet-bg text-tone-violet-fg',
  },
  {
    id: 'alerts',
    title: 'Stock alerts',
    text: 'Hear about low stock before a product sells out.',
    tone: 'bg-tone-orange-bg text-tone-orange-fg',
  },
  {
    id: 'audit',
    title: 'Audit trail',
    text: 'See who changed what, and when, on every record.',
    tone: 'bg-tone-info-bg text-tone-info-fg',
  },
] as const

function Slide({
  title,
  text,
  tone,
  index,
  total,
  className,
}: {
  title: string
  text: string
  tone: string
  index: number
  total: number
  className?: string
}) {
  return (
    <div className={cn('flex h-44 flex-col justify-end rounded-xl p-5', tone, className)}>
      <p className="text-xs leading-4 font-medium tabular-nums">
        {index + 1} of {total}
      </p>
      <p className="mt-1 text-base leading-6 font-semibold">{title}</p>
      <p className="text-sm leading-5 text-pretty">{text}</p>
    </div>
  )
}

export default function CarouselPage() {
  return (
    <Page>
      <PageHeader title="Carousel">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>UI elements</Breadcrumb>
          <Breadcrumb>Carousel</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <DemoGrid>
          <DemoCard
            title="One slide at a time"
            description="Previous and next buttons with position dots. Arrow keys work while focus is inside."
          >
            <Carousel aria-label="Recent releases">
              <CarouselContent>
                {releases.map((release, index) => (
                  <CarouselItem
                    key={release.id}
                    aria-label={`${index + 1} of ${releases.length}: ${release.title}`}
                  >
                    <Slide {...release} index={index} total={releases.length} />
                  </CarouselItem>
                ))}
              </CarouselContent>
              <div className="mt-4 flex items-center justify-between gap-3">
                <CarouselPrevious aria-label="Previous release" />
                <CarouselDots />
                <CarouselNext aria-label="Next release" />
              </div>
            </Carousel>
          </DemoCard>

          <DemoCard title="Looping" description="With the loop option the buttons never disable.">
            <Carousel aria-label="Recent releases, looping" options={{ loop: true }}>
              <CarouselContent>
                {releases.map((release, index) => (
                  <CarouselItem
                    key={release.id}
                    aria-label={`${index + 1} of ${releases.length}: ${release.title}`}
                  >
                    <Slide {...release} index={index} total={releases.length} />
                  </CarouselItem>
                ))}
              </CarouselContent>
              <div className="mt-4 flex items-center justify-center gap-3">
                <CarouselPrevious variant="ghost" aria-label="Previous release (looping)" />
                <CarouselDots />
                <CarouselNext variant="ghost" aria-label="Next release (looping)" />
              </div>
            </Carousel>
          </DemoCard>

          <DemoCard
            title="Several slides in view"
            description="Two slides on phones, three from the small breakpoint, aligned to the start."
            className="md:col-span-2"
          >
            <Carousel aria-label="Release highlights" options={{ align: 'start' }}>
              <CarouselContent>
                {releases.map((release, index) => (
                  <CarouselItem
                    key={release.id}
                    className="basis-4/5 sm:basis-1/2 lg:basis-1/3"
                    aria-label={`${index + 1} of ${releases.length}: ${release.title}`}
                  >
                    <Slide {...release} index={index} total={releases.length} />
                  </CarouselItem>
                ))}
              </CarouselContent>
              <div className="mt-4 flex items-center justify-end gap-2">
                <CarouselPrevious aria-label="Previous highlights" />
                <CarouselNext aria-label="Next highlights" />
              </div>
            </Carousel>
          </DemoCard>

          <DemoCard title="Vertical" description="Up and down arrow keys move between slides.">
            <Carousel aria-label="Release notes, vertical" orientation="vertical">
              <CarouselContent className="h-48">
                {releases.map((release, index) => (
                  <CarouselItem
                    key={release.id}
                    aria-label={`${index + 1} of ${releases.length}: ${release.title}`}
                  >
                    <Slide {...release} index={index} total={releases.length} />
                  </CarouselItem>
                ))}
              </CarouselContent>
              <div className="mt-4 flex items-center justify-between gap-3">
                <CarouselPrevious aria-label="Previous note" />
                <CarouselDots />
                <CarouselNext aria-label="Next note" />
              </div>
            </Carousel>
          </DemoCard>

          <DemoCard
            title="Single slide"
            description="With one slide the dots are hidden and both buttons are disabled."
          >
            <Carousel aria-label="Single announcement">
              <CarouselContent>
                <CarouselItem aria-label="1 of 1: Saved filters">
                  <Slide {...releases[0]} index={0} total={1} />
                </CarouselItem>
              </CarouselContent>
              <div className="mt-4 flex items-center justify-between gap-3">
                <CarouselPrevious aria-label="Previous announcement" />
                <CarouselDots />
                <CarouselNext aria-label="Next announcement" />
              </div>
            </Carousel>
          </DemoCard>
        </DemoGrid>
      </PageContent>
    </Page>
  )
}
