import type { Metadata } from 'next'

import { Page, PageContent, PageHeader } from '@/components/shell/page-header'
import { readSimulations, type SearchParams } from '@/components/widgets/simulation'
import { CRM_WIDGETS } from '@/services/crm'

import { CrmActivity } from './_components/activity'
import { CrmKpis } from './_components/kpis'
import { LeadGrowth } from './_components/lead-growth'
import { LeadSources } from './_components/lead-sources'
import { LeadsReport } from './_components/leads-report'
import { UpcomingAgenda } from './_components/upcoming-agenda'

export const metadata: Metadata = {
  title: 'CRM',
  description: 'Revenue, leads, deals, sales reps and upcoming meetings.',
}

export default async function CrmDashboardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const simulate = readSimulations(await searchParams, CRM_WIDGETS)

  return (
    <Page>
      <PageHeader
        title="CRM"
        description="Your pipeline this quarter: leads, deals and what is next on the agenda."
      />
      <PageContent>
        <CrmKpis simulate={simulate.kpis} />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          <LeadGrowth simulate={simulate.growth} className="xl:col-span-2" />
          <LeadSources simulate={simulate.sources} />
        </div>
        <LeadsReport simulate={simulate.reps} />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <UpcomingAgenda simulate={simulate.agenda} />
          <CrmActivity simulate={simulate.activity} />
        </div>
      </PageContent>
    </Page>
  )
}
