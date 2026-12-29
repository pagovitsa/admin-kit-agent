'use client'

import { useQuery } from '@tanstack/react-query'
import type { ColumnDef } from '@tanstack/react-table'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DataTable } from '@/components/ui/data-table'
import { AlertDialog, DialogTrigger } from '@/components/ui/dialog'
import { NumberField } from '@/components/ui/number-field'
import { TextField } from '@/components/ui/text-field'
import type { Row, Section } from '@/config/admin'
import { can, recordSchema } from '@/lib/admin-policy'
import { recordText } from '@/lib/record-display'
import { el, useAdminSession } from './admin-session'

type Item = { id: string; data: Row }
type Page = { items: Item[]; hasMore: boolean }
const empty: Item[] = []
const limit = 20

export function CrudPage({ section }: { section: Section }) {
  const { role, request, key } = useAdminSession()
  const [page, setPage] = useState(1)
  const [draft, setDraft] = useState<Item | null>(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const endpoint = '/api/admin/' + section.slug
  const records = useQuery<Page>({
    queryKey: ['admin', key, section.slug, page],
    queryFn: async ({ signal }) =>
      (await request(endpoint + '?page=' + page + '&limit=' + limit, { signal })).json(),
    retry: false,
    gcTime: 0,
  })
  const items = records.data?.items ?? empty
  const edit = el ? 'Επεξεργασία' : 'Edit'
  const remove = el ? 'Διαγραφή' : 'Delete'
  const create = el ? 'Νέα εγγραφή' : 'Add record'
  const cancel = el ? 'Ακύρωση' : 'Cancel'
  const failed = el ? 'Η ενέργεια απέτυχε. Δοκίμασε ξανά.' : 'Request failed. Please retry.'
  function start(item: Item | null) {
    setError('')
    setDraft(item)
  }
  async function save(method: 'POST' | 'PATCH' | 'DELETE', item: Item) {
    if (saving) return
    const fields = recordSchema(section.fields).safeParse(item.data)
    if (!fields.success && method !== 'DELETE') {
      setError(el ? 'Έλεγξε τα πεδία.' : 'Check all fields.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await request(endpoint + (item.id ? '/' + item.id : ''), {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: method === 'DELETE' ? undefined : JSON.stringify(fields.data),
      })
      start(null)
      if (method === 'POST' && page !== 1) setPage(1)
      else if (method === 'DELETE' && items.length === 1 && page > 1) setPage(page - 1)
      else await records.refetch()
    } catch {
      setError(failed)
    } finally {
      setSaving(false)
    }
  }
  const columns: ColumnDef<Item>[] = section.fields.map((field) => ({
    id: 'value-' + field.key,
    header: field.label,
    accessorFn: (item) => item.data[field.key],
    cell: ({ getValue }) => recordText(getValue()),
    enableSorting: false,
  }))
  if (can(role, 'PATCH'))
    columns.push({
      id: 'actions',
      header: el ? 'Ενέργειες' : 'Actions',
      cell: ({ row: { original } }) => {
        const label = String(original.data[section.fields[0]!.key])
        return (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              aria-label={edit + ' ' + label}
              isDisabled={saving || !!draft}
              onPress={() => start(original)}
            >
              {edit}
            </Button>
            {can(role, 'DELETE') && (
              <DialogTrigger>
                <Button
                  size="sm"
                  variant="danger-secondary"
                  aria-label={remove + ' ' + label}
                  isDisabled={saving || !!draft}
                >
                  {remove}
                </Button>
                <AlertDialog
                  title={remove + ' ' + label + '?'}
                  actionLabel={remove}
                  cancelLabel={cancel}
                  onAction={() => save('DELETE', original)}
                >
                  {el ? 'Η διαγραφή είναι οριστική.' : 'This permanently deletes the record.'}
                </AlertDialog>
              </DialogTrigger>
            )}
          </div>
        )
      },
    })
  return (
    <div data-admin-section={section.slug} className="space-y-5 p-4 lg:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{section.label}</h1>
        {can(role, 'POST') && !draft && (
          <Button isDisabled={saving} onPress={() => start({ id: '', data: {} })}>
            {create}
          </Button>
        )}
      </div>
      {draft && (
        <Card>
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={(event) => {
              event.preventDefault()
              void save(draft.id ? 'PATCH' : 'POST', draft)
            }}
          >
            <h2 className="font-semibold sm:col-span-2">{draft.id ? edit : create}</h2>
            {section.fields.map((field) => {
              const value = draft.data[field.key]
              const change = (next: string | number) =>
                setDraft(
                  (prev) =>
                    prev && {
                      ...prev,
                      data: { ...prev.data, [field.key]: next },
                    },
                )
              return field.type === 'number' ? (
                <NumberField
                  key={field.key}
                  label={field.label}
                  isRequired
                  value={typeof value === 'number' ? value : NaN}
                  onChange={change}
                />
              ) : (
                <TextField
                  key={field.key}
                  label={field.label}
                  isRequired
                  maxLength={500}
                  value={String(value ?? '')}
                  onChange={change}
                />
              )
            })}
            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit" isPending={saving}>
                {el ? 'Αποθήκευση' : 'Save'}
              </Button>
              <Button
                variant="secondary"
                type="button"
                isDisabled={saving}
                onPress={() => start(null)}
              >
                {cancel}
              </Button>
            </div>
          </form>
        </Card>
      )}
      {error && (
        <p role="alert" className="text-tone-danger-fg">
          {error}
        </p>
      )}
      <Card padding="none">
        <DataTable
          caption={section.label}
          columns={columns}
          data={items}
          pageSize={limit}
          getRowId={(row) => row.id}
          status={records.isError ? 'error' : records.isPending ? 'loading' : 'ready'}
          onRetry={() => void records.refetch()}
          errorMessage={failed}
        />
      </Card>
      <div className="flex items-center justify-end gap-3">
        <Button
          variant="secondary"
          isDisabled={page <= 1 || saving || !!draft}
          onPress={() => setPage(page - 1)}
        >
          {el ? 'Προηγούμενη' : 'Previous'}
        </Button>
        <span className="text-sm text-fg-muted" aria-live="polite">
          {el ? 'Σελίδα' : 'Page'} {page}
        </span>
        <Button
          variant="secondary"
          isDisabled={!records.data?.hasMore || saving || !!draft}
          onPress={() => setPage(page + 1)}
        >
          {el ? 'Επόμενη' : 'Next'}
        </Button>
      </div>
    </div>
  )
}
