import { NextResponse } from 'next/server'
import { redis, SCAN_ALL, scanKeys } from '@/lib/redis'

export async function POST() {
  const keys = await scanKeys(SCAN_ALL)
  if (keys.length > 0) {
    // delete in batches of 500
    for (let i = 0; i < keys.length; i += 500) {
      const chunk = keys.slice(i, i + 500)
      await redis.del(...chunk)
    }
  }
  return NextResponse.json({ status: 'cleared', cleared: keys.length })
}
