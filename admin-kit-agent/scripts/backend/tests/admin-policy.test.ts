import { test, expect } from 'vitest'
import { can, pagination, recordSchema, roleSchema } from '@/lib/admin-policy'

test('missing or unknown roles have no API access', () => {
  for (const role of [undefined, '', 'owner', 'ADMIN'])
    expect(roleSchema.safeParse(role).success).toBe(false)
  for (const role of ['viewer', 'editor', 'admin'] as const) {
    expect(can(role, 'GET')).toBe(true)
    expect(can(role, 'DELETE')).toBe(role === 'admin')
    for (const verb of ['POST', 'PATCH']) expect(can(role, verb)).toBe(role !== 'viewer')
  }
})
test('pagination rejects unbounded, ambiguous and duplicate input', () => {
  expect(pagination(new URLSearchParams('page=3&limit=5'))).toEqual({ page: 3, limit: 5, skip: 10 })
  for (const value of [
    'page=0',
    'limit=101',
    'limit=-1',
    'page=1&page=2',
    'page=1e2',
    'page=99999&limit=100',
    'unknown=1',
  ])
    expect(pagination(new URLSearchParams(value))).toBeNull()
})
test('records allow only typed and registered fields', () => {
  const schema = recordSchema([
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'amount', label: 'Amount', type: 'number' },
  ])
  expect(schema.parse({ title: ' Test ', amount: 0 })).toEqual({ title: 'Test', amount: 0 })
  for (const item of [
    { title: ' ' },
    { title: 'Test', amount: '1' },
    { title: 'A', amount: Infinity },
    { title: 'A', amount: 5, role: 'admin' },
  ])
    expect(schema.safeParse(item).success).toBe(false)
})
