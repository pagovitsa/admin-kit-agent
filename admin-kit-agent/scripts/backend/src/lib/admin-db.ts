import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'

const shared = globalThis as typeof globalThis & { adminKitDb?: PrismaClient }
export function database() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) throw Error('Database is not configured')
  return (shared.adminKitDb ??= new PrismaClient({
    adapter: new PrismaPg({ connectionString, max: 5, connectionTimeoutMillis: 5000 }),
  }))
}
