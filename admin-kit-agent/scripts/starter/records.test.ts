import { afterEach, expect, test, vi } from 'vitest'

import { recordMatches, recordText } from '@/lib/record-display'
import { fetchRecords, recordErrorMessage } from '@/services/records'

const section = {
  slug: 'stock',
  label: 'Stock',
  fields: [{ key: 'length', label: 'Length' }],
  rows: [],
  endpoint: '/api/stock',
}
const load = () => fetchRecords(section, new AbortController().signal)
afterEach(() => {
  vi.unstubAllGlobals()
})

test('API rejects invalid rows and reports the row and field', async () => {
  for (const bad of [
    'wrong',
    ['bad'],
    null,
    42,
    {},
    Object.create({ length: 3 }),
    { length: Infinity },
  ]) {
    vi.stubGlobal('fetch', async () => ({ ok: true, json: async () => [{ length: 1 }, bad] }))
    await expect(load()).rejects.toThrow('Invalid row 2, field: length')
  }
})
test('API accepts zero and valid text after retry', async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(Response.json([], { status: 503 }))
    .mockResolvedValueOnce(Response.json([{ length: 0 }, { length: 'N/A' }]))
  vi.stubGlobal('fetch', fetch)
  await expect(load()).rejects.toThrow('503')
  await expect(load()).resolves.toEqual([{ length: 0 }, { length: 'N/A' }])
})

test('Greek display and matching retain precision and textual IDs', () => {
  expect(recordText(1234.5, 'el-GR')).toBe('1.234,5')
  expect(recordText(0.00012345, 'el-GR')).toBe('0,00012345')
  expect(recordText('001234', 'el-GR')).toBe('001234')
  expect(recordText(1234.5, 'en-US')).toBe('1234.5')
  for (const q of ['1234.5', '1234,5', ' 1.234,5 '])
    expect(recordMatches(1234.5, q, 'el-GR')).toBe(true)
  expect(recordMatches('Μέλι', 'ΜΕΛΙ', 'el-GR')).toBe(true)
  expect(recordMatches('Νήσος', 'ΝΗΣΟΣ', 'el-GR')).toBe(true)
  expect(recordMatches('001234', '1.234', 'el-GR')).toBe(false)
})
test('typed API rejects mismatches and distinguishes invalid data from network failures', async () => {
  const typed = { ...section, fields: [{ key: 'length', label: 'Length', type: 'number' }] }
  vi.stubGlobal('fetch', async () => Response.json([{ length: '12' }]))
  const error = await fetchRecords(typed, new AbortController().signal).catch((e: Error) => e)
  expect(error).toBeInstanceOf(Error)
  if (error instanceof Error) {
    expect(recordErrorMessage(error, 'el-GR')).toContain('μορφή')
    expect(recordErrorMessage(error, 'en-US')).toContain('Invalid row 1')
  }
  expect(recordErrorMessage(new TypeError('network'), 'el-GR')).toBeUndefined()
})
