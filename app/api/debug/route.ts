import { NextResponse } from 'next/server'
import { redis } from '@/lib/redis'

export async function GET() {
  const [meta, body] = await Promise.all([
    redis.get<string>('wo:debug:last_meta'),
    redis.get<string>('wo:debug:last_body'),
  ])
  let parsedMeta: unknown = null
  let parsedBody: unknown = null
  try { parsedMeta = meta ? (typeof meta === 'string' ? JSON.parse(meta) : meta) : null } catch { parsedMeta = meta }
  try { parsedBody = body ? (typeof body === 'string' ? JSON.parse(body) : body) : null } catch { parsedBody = body }
  return NextResponse.json({ meta: parsedMeta, last_body: parsedBody })
}
