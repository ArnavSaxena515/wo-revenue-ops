import { Redis } from '@upstash/redis'

export const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

export const PREFIX = {
  customers: 'wo:customers:',
  contracts: 'wo:contracts:',
  invoices: 'wo:invoices:',
  revenue_recognition: 'wo:revenue_recognition:',
} as const

export const LAST_SYNCED_KEY = 'wo:meta:last_synced'
export const SCAN_ALL = 'wo:*'

export async function scanKeys(pattern: string): Promise<string[]> {
  let cursor: string | number = 0
  const keys: string[] = []
  do {
    const result: [string | number, string[]] = await redis.scan(cursor, { match: pattern, count: 1000 })
    const nextCursor = result[0]
    const batch = result[1]
    keys.push(...batch)
    cursor = nextCursor
  } while (cursor && cursor !== '0' && cursor !== 0)
  return keys
}
