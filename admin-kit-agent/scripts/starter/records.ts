import type { Row, Section } from '@/config/admin'

class RecordDataError extends Error {}

export function recordErrorMessage(error: Error | null, locale: string) {
  if (!error) return undefined
  if (locale !== 'el-GR') return error.message
  if (error instanceof RecordDataError || error instanceof SyntaxError)
    return 'Η μορφή των δεδομένων δεν είναι έγκυρη. Ελέγξτε την απόκριση του API.'
  if (error.message.startsWith('Request failed ('))
    return 'Ο διακομιστής δεν μπόρεσε να εξυπηρετήσει το αίτημα.'
  return undefined
}

export async function fetchRecords(section: Section, signal: AbortSignal): Promise<Row[]> {
  if (!section.endpoint) return section.rows
  if (!/^\/api\/[\w-]+(?:\/[\w-]+)*$/.test(section.endpoint)) throw Error('Invalid API path')
  const response = await fetch(section.endpoint, {
    signal,
    redirect: 'error',
    cache: 'no-store',
    headers: { Accept: 'application/json' },
  })
  if (!response.ok) throw Error('Request failed (' + response.status + ')')
  const result: unknown = await response.json()
  if (!Array.isArray(result)) throw new RecordDataError('Expected an array')
  return result.map((row, index) =>
    Object.fromEntries(
      section.fields.map(({ key, type }) => {
        const problem = 'Invalid row ' + (index + 1) + ', field: ' + key
        if (!row || typeof row !== 'object' || Array.isArray(row) || !Object.hasOwn(row, key))
          throw new RecordDataError(problem)
        const value: unknown = row[key]
        if (!(
          (type !== 'number' && typeof value === 'string') ||
          (type !== 'text' && typeof value === 'number' && Number.isFinite(value))
        ))
          throw new RecordDataError(problem)
        return [key, value]
      }),
    ),
  )
}
