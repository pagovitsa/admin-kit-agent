import { z } from 'zod'
import type { Section } from '@/config/admin'

export const roleSchema = z.enum(['viewer', 'editor', 'admin'])
export type Role = z.infer<typeof roleSchema>
export function can(role: Role, method: string) {
  switch (method) {
    case 'GET':
      return true
    case 'POST':
    case 'PATCH':
      return role === 'admin' || role === 'editor'
    case 'DELETE':
      return role === 'admin'
    default:
      return false
  }
}

export function recordSchema(fields: Section['fields']) {
  return z.strictObject(
    Object.fromEntries(
      fields.map(({ key, type }) => [
        key,
        type === 'number' ? z.number().finite() : z.string().trim().min(1).max(500),
      ]),
    ),
  )
}

export function pagination(params: URLSearchParams) {
  for (const key of params.keys()) {
    if (!['page', 'limit'].includes(key) || params.getAll(key).length !== 1) return null
  }
  const page = params.get('page') ?? '1'
  const limit = params.get('limit') ?? '20'
  if (!/^[1-9]\d{0,4}$/.test(page) || !/^[1-9]\d{0,2}$/.test(limit) || +limit > 100) return null
  const skip = (+page - 1) * +limit
  if (skip > 100000) return null
  return { page: +page, limit: +limit, skip }
}
