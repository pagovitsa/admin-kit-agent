import { beforeEach, expect, test, vi } from 'vitest'
import { GET, POST, PATCH, DELETE } from '@/app/api/admin/[[...resource]]/route'

const { auth, db, rows } = vi.hoisted(() => {
  const rows = { findMany: vi.fn(), create: vi.fn(), deleteMany: vi.fn() }
  return { auth: vi.fn(), db: vi.fn(() => ({ adminRecord: rows })), rows }
})
vi.mock('@/lib/admin-db', () => ({ database: db }))
vi.mock('@supabase/supabase-js', () => ({ createClient: () => ({ auth: { getUser: auth } }) }))
vi.mock('@/config/admin', () => ({
  admin: {
    sections: [
      { slug: 'notes', crud: true, fields: [{ key: 'text', type: 'text' }] },
      { slug: 'public', rows: [] },
    ],
  },
}))

const id = 'c71de235-5c0b-4972-99bb-434bb61ec5e3'
function call(
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
  path: string,
  token?: string,
  body?: unknown,
) {
  const url = new URL('http://localhost/api/admin/' + path)
  const request = new Request(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: 'Bearer ' + token }),
    },
    body: JSON.stringify(body),
  })
  return { GET, POST, PATCH, DELETE }[method](request, {
    params: Promise.resolve({ resource: url.pathname.split('/').slice(3) }),
  })
}

beforeEach(() => {
  vi.clearAllMocks()
  auth.mockImplementation(async (token: string) => ({
    data: {
      user:
        token === 'bad'
          ? null
          : { app_metadata: { admin_kit_role: token }, user_metadata: { admin_kit_role: 'admin' } },
    },
    error: null,
  }))
})
test('unverified or unauthorized requests never reach storage', async () => {
  expect((await call('GET', 'notes')).status).toBe(401)
  expect((await call('GET', 'notes', 'bad')).status).toBe(401)
  expect((await call('GET', 'notes', 'unknown')).status).toBe(403)
  expect((await call('POST', 'notes', 'viewer', {})).status).toBe(403)
  expect((await call('DELETE', 'notes/' + id, 'editor')).status).toBe(403)
  expect((await call('GET', 'public', 'admin')).status).toBe(404)
  expect((await call('GET', 'other', 'admin')).status).toBe(404)
  expect(db).not.toHaveBeenCalled()
})
test('strict request validation runs before persistence', async () => {
  expect((await call('GET', 'notes?limit=999', 'viewer')).status).toBe(400)
  expect((await call('POST', 'notes', 'editor', { text: 'ok', extra: 1 })).status).toBe(422)
  expect((await call('PATCH', 'notes/' + id, 'admin', {})).status).toBe(422)
  expect((await call('POST', 'notes', 'admin', { text: 'x'.repeat(70000) })).status).toBe(413)
  expect(db).not.toHaveBeenCalled()
})
test('limit plus one determines hasMore and every mutation scopes the section', async () => {
  const item = { id, data: { text: 'sample' } }
  rows.findMany.mockResolvedValue([item, item])
  const response = await call('GET', 'notes?limit=1&page=2', 'viewer')
  expect(response.headers.get('cache-control')).toContain('no-store')
  expect(await response.json()).toEqual({ items: [item], page: 2, limit: 1, hasMore: true })
  expect(rows.findMany).toHaveBeenCalledWith(
    expect.objectContaining({ where: { section: 'notes' }, skip: 1, take: 2 }),
  )
  rows.create.mockResolvedValue(item)
  expect((await call('POST', 'notes', 'editor', item.data)).status).toBe(201)
  expect(rows.create).toHaveBeenCalledWith(
    expect.objectContaining({ data: { section: 'notes', data: item.data } }),
  )
  rows.deleteMany.mockResolvedValue({ count: 0 })
  expect((await call('DELETE', 'notes/' + id, 'admin')).status).toBe(404)
  expect(rows.deleteMany).toHaveBeenCalledWith({ where: { section: 'notes', id } })
})
