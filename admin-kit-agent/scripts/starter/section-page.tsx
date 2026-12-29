'use client'

import { useQuery } from '@tanstack/react-query'
import type { ColumnDef } from '@tanstack/react-table'
import { useMemo, useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { DataTable } from '@/components/ui/data-table'
import { SearchField } from '@/components/ui/text-field'
import type { Row, Section } from '@/config/admin'
import { uiText } from '@/config/messages'
import { localeConfig } from '@/config/locale'
import { recordText, recordMatches } from '@/lib/record-display'
import { fetchRecords, recordErrorMessage } from '@/services/records'

const EMPTY: Row[] = []

export function SectionPage({ section }: { section: Section }) {
  const [search, setSearch] = useState('')
  const query = useQuery({
    queryKey: ['records', section.slug, section.endpoint],
    enabled: Boolean(section.endpoint),
    queryFn: ({ signal }) => fetchRecords(section, signal),
    retry: false,
  })
  const rows = section.endpoint ? (query.data ?? EMPTY) : section.rows
  const columns = useMemo<ColumnDef<Row>[]>(
    () =>
      section.fields.map(({ key, label }) => ({
        accessorKey: key,
        header: label,
        cell: ({ getValue }) =>
          key === 'status' ? (
            <Badge tone="brand">{recordText(getValue())}</Badge>
          ) : (
            recordText(getValue())
          ),
      })),
    [section.fields],
  )
  return (
    <div data-admin-section={section.slug} className="space-y-6 p-4 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">{section.label}</h1>
        <SearchField
          aria-label={uiText('Search') + ' ' + section.label}
          placeholder={uiText('Search…')}
          value={search}
          onChange={setSearch}
        />
      </div>
      <Card padding="none">
        <DataTable
          caption={section.label}
          columns={columns}
          data={rows}
          globalFilter={search}
          globalFilterFn={(row, columnId, filter: string) =>
            recordMatches(row.getValue(columnId), filter)
          }
          status={
            !section.endpoint
              ? 'ready'
              : query.isError
                ? 'error'
                : query.isPending
                  ? 'loading'
                  : 'ready'
          }
          onRetry={() => void query.refetch()}
          errorMessage={recordErrorMessage(query.error, localeConfig.interfaceLocale)}
        />
      </Card>
    </div>
  )
}
