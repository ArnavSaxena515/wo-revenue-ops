import { NextResponse } from 'next/server'
import { redis, LAST_SYNCED_KEY } from '@/lib/redis'

export async function GET() {
  const last_updated = await redis.get<string>(LAST_SYNCED_KEY)
  return NextResponse.json({ last_updated: last_updated || null })
}
