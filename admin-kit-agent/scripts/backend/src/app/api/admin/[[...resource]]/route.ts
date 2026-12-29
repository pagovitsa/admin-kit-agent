import { createClient } from '@supabase/supabase-js'
import { z } from 'zod'
import { admin } from '@/config/admin'
import { database } from '@/lib/admin-db'
import { can, pagination, recordSchema, roleSchema } from '@/lib/admin-policy'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
type Context = { params: Promise<{ resource?: string[] }> }
const maxBody = 64 * 1024
const reply = (status: number, body: unknown) =>
  Response.json(body, {
    status,
    headers: { 'Cache-Control': 'private, no-store', Vary: 'Authorization' },
  })

async function readJson(request: Request) {
  if (
    request.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() !== 'application/json'
  )
    return { error: 415 } as const
  if (Number(request.headers.get('content-length')) > maxBody) return { error: 413 } as const
  const reader = request.body?.getReader()
  if (!reader) return { error: 400 } as const
  const buffer = new Uint8Array(maxBody)
  let length = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      if (length + value.length > maxBody) {
        await reader.cancel()
        return { error: 413 } as const
      }
      buffer.set(value, length)
      length += value.length
    }
    const value: unknown = JSON.parse(
      new TextDecoder('utf-8', { fatal: true }).decode(buffer.subarray(0, length)),
    )
    return { value }
  } catch {
    return { error: 400 } as const
  }
}

async function handle(request: Request, context: Context) {
  const token = request.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1]
  if (!token) return reply(401, { error: 'unauthenticated' })
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } },
    )
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser(token)
    if (error || !user) return reply(401, { error: 'invalid_session' })
    // Only the auth administrator may assign roles. Never trust user_metadata or request fields.
    const role = roleSchema.safeParse(user.app_metadata.admin_kit_role)
    const method = request.method
    if (!role.success || !can(role.data, method)) return reply(403, { error: 'forbidden' })
    const { resource = [] } = await context.params
    if (!resource.length && method === 'GET') return reply(200, { role: role.data })
    const [slug, id] = resource
    const section = admin.sections.find((s) => s.slug === slug && s.crud)
    if (!section || resource.length > 2 || (id && !z.uuid().safeParse(id).success))
      return reply(404, { error: 'not_found' })
    const where = { section: section.slug }
    const query = new URL(request.url).searchParams
    const schema = recordSchema(section.fields)
    const select = { id: true, data: true } as const
    if (method === 'GET' && !id) {
      const paging = pagination(query)
      if (!paging) return reply(400, { error: 'invalid_page' })
      const { skip, limit, page } = paging
      const result = await database().adminRecord.findMany({
        where,
        select,
        skip,
        take: limit + 1,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      })
      const items = result
        .slice(0, limit)
        .map((row) => ({ id: row.id, data: schema.parse(row.data) }))
      return reply(200, { items, page, limit, hasMore: result.length > limit })
    }
    if (query.size) return reply(400, { error: 'unexpected_query' })
    if (method === 'GET' && id) {
      const row = await database().adminRecord.findFirst({ where: { ...where, id }, select })
      return row
        ? reply(200, { id, data: schema.parse(row.data) })
        : reply(404, { error: 'not_found' })
    }
    if (method === 'DELETE' && id) {
      const { count } = await database().adminRecord.deleteMany({ where: { ...where, id } })
      return count ? reply(200, { id }) : reply(404, { error: 'not_found' })
    }
    if ((method === 'POST' && !id) || (method === 'PATCH' && id)) {
      const body = await readJson(request)
      if (body.error) return reply(body.error, { error: 'invalid_request' })
      const parsed = (id ? schema.partial() : schema).safeParse(body.value)
      if (!parsed.success || !Object.keys(parsed.data).length)
        return reply(422, { error: 'invalid_fields' })
      if (!id) {
        const data = schema.parse(parsed.data)
        return reply(201, await database().adminRecord.create({ data: { ...where, data }, select }))
      }
      const updated = await database().$transaction(
        async (tx) => {
          const row = await tx.adminRecord.findFirst({ where: { ...where, id }, select })
          if (!row) return null
          const data = schema.parse({ ...schema.parse(row.data), ...parsed.data })
          return tx.adminRecord.update({ where: { ...where, id }, data: { data }, select })
        },
        { isolationLevel: 'Serializable' },
      )
      return updated ? reply(200, updated) : reply(404, { error: 'not_found' })
    }
    return reply(405, { error: 'method_not_allowed' })
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'P2034')
      return reply(409, { error: 'retry_write' })
    return reply(503, { error: 'service_unavailable' })
  }
}
export { handle as GET, handle as POST, handle as PATCH, handle as DELETE }
