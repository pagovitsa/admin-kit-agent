import type { Metadata } from 'next'

import { DemoCard, DemoGrid } from '@/components/shell/demo-card'
import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { Breadcrumb, Breadcrumbs } from '@/components/ui/breadcrumbs'

import { LinkPaginationDemo, PaginationDemo } from './_components/pagination-demos'

export const metadata: Metadata = { title: 'Pagination' }

const LINK_DEMO_PAGES = 9

function parsePage(value: string | string[] | undefined): number {
  const page = Number(Array.isArray(value) ? value[0] : value)
  return Number.isInteger(page) && page >= 1 && page <= LINK_DEMO_PAGES ? page : 1
}

export default async function PaginationPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>
}) {
  const { page } = await searchParams

  return (
    <Page>
      <PageHeader title="Pagination">
        <Breadcrumbs>
          <Breadcrumb href="/">Home</Breadcrumb>
          <Breadcrumb>UI elements</Breadcrumb>
          <Breadcrumb>Pagination</Breadcrumb>
        </Breadcrumbs>
      </PageHeader>
      <PageContent>
        <DemoGrid>
          <DemoCard
            title="Numbered"
            description="First, last and the pages around the current one; gaps collapse into an ellipsis."
          >
            <PaginationDemo label="Numbered example" totalPages={12} initialPage={6} />
          </DemoCard>

          <DemoCard
            title="Compact"
            description="Arrows with “Page 3 of 12” between them, for narrow places."
          >
            <PaginationDemo
              label="Compact example"
              totalPages={12}
              initialPage={3}
              variant="compact"
            />
          </DemoCard>

          <DemoCard title="Few pages" description="With a handful of pages every number is shown.">
            <PaginationDemo label="Few pages example" totalPages={4} />
          </DemoCard>

          <DemoCard title="More siblings" description="Two pages on each side of the current one.">
            <PaginationDemo
              label="Wide range example"
              totalPages={40}
              initialPage={20}
              siblings={2}
            />
          </DemoCard>

          <DemoCard
            title="Edges"
            description="On the first page Previous is disabled; with one page both arrows are."
          >
            <div className="space-y-5">
              <PaginationDemo label="First page example" totalPages={8} initialPage={1} />
              <PaginationDemo label="Single page example" totalPages={1} />
            </div>
          </DemoCard>

          <DemoCard
            title="Links"
            description="Each page is a real link, so the page number is in the URL and survives a reload."
          >
            <LinkPaginationDemo page={parsePage(page)} totalPages={LINK_DEMO_PAGES} />
          </DemoCard>

          <DemoCard
            title="Many pages"
            description="The control keeps the same width while paging, even with thousands of pages."
            className="md:col-span-2"
          >
            <PaginationDemo label="Many pages example" totalPages={2480} initialPage={1240} />
          </DemoCard>
        </DemoGrid>
      </PageContent>
    </Page>
  )
}
