import { NextResponse } from 'next/server'
import { redis, PREFIX, LAST_SYNCED_KEY, scanKeys } from '@/lib/redis'

async function fetchGroup<T>(prefix: string): Promise<T[]> {
  const keys = await scanKeys(prefix + '*')
  if (keys.length === 0) return []
  const values = await redis.mget<(T | string | null)[]>(...keys)
  return (values || [])
    .map((v) => {
      if (v == null) return null
      if (typeof v === 'string') {
        try { return JSON.parse(v) as T } catch { return null }
      }
      return v as T
    })
    .filter((v): v is T => v != null)
}

export async function GET() {
  const [customers, contracts, invoices, revenue_recognition, last_synced] = await Promise.all([
    fetchGroup(PREFIX.customers),
    fetchGroup(PREFIX.contracts),
    fetchGroup(PREFIX.invoices),
    fetchGroup(PREFIX.revenue_recognition),
    redis.get<string>(LAST_SYNCED_KEY),
  ])

  return NextResponse.json({
    customers,
    contracts,
    invoices,
    revenue_recognition,
    last_synced: last_synced || null,
  })
}
