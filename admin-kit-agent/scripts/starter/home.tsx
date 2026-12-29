import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'

import { Card } from '@/components/ui/card'
import { uiText } from '@/config/messages'
import { admin } from '@/config/admin'

export default function Overview() {
  return (
    <div className="space-y-7 p-4 lg:p-8">
      <header>
        <p className="mb-2 text-sm font-medium text-fg-muted">{admin.name}</p>
        <h1 className="text-3xl font-semibold tracking-tight">{admin.home}</h1>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
        {admin.sections.map((section) => (
          <Link className="rounded-xl outline-brand" key={section.slug} href={'/' + section.slug}>
            <Card className="h-full transition-colors hover:border-brand">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-medium">{section.label}</h2>
                <ArrowUpRight aria-hidden="true" className="size-5 text-fg-muted" />
              </div>
              <div className="mt-6 text-3xl font-semibold tabular-nums">
                {section.endpoint || section.crud ? uiText('Open') : section.rows.length}
              </div>
              <p className="mt-3 truncate text-sm text-fg-muted">
                {section.fields.map((f) => f.label).join(' · ')}
              </p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
