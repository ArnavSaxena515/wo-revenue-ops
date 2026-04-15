import { NextRequest, NextResponse } from 'next/server'
import { redis, PREFIX, LAST_SYNCED_KEY } from '@/lib/redis'

type AnyRec = Record<string, unknown>

export async function POST(req: NextRequest) {
  let body: AnyRec
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid JSON' }, { status: 400 })
  }

  const customers = Array.isArray(body.customers) ? (body.customers as AnyRec[]) : []
  const contracts = Array.isArray(body.contracts) ? (body.contracts as AnyRec[]) : []
  const invoices = Array.isArray(body.invoices) ? (body.invoices as AnyRec[]) : []
  const revRec = Array.isArray(body.revenue_recognition) ? (body.revenue_recognition as AnyRec[]) : []

  const writes: Promise<unknown>[] = []

  for (const c of customers) {
    const id = c['source-id']
    if (!id) continue
    writes.push(redis.set(PREFIX.customers + id, JSON.stringify(c)))
  }
  for (const c of contracts) {
    const id = c['source-id']
    if (!id) continue
    writes.push(redis.set(PREFIX.contracts + id, JSON.stringify(c)))
  }
  for (const inv of invoices) {
    const id = inv['source-id']
    if (!id) continue
    writes.push(redis.set(PREFIX.invoices + id, JSON.stringify(inv)))
  }
  for (const r of revRec) {
    const cid = r['customer-source-id']
    const po = r['performance-obligation']
    if (!cid || !po) continue
    writes.push(redis.set(`${PREFIX.revenue_recognition}${cid}:${po}`, JSON.stringify(r)))
  }

  writes.push(redis.set(LAST_SYNCED_KEY, new Date().toISOString()))

  await Promise.all(writes)

  return NextResponse.json({
    success: true,
    counts: {
      customers: customers.length,
      contracts: contracts.length,
      invoices: invoices.length,
      revenue_recognition: revRec.length,
    },
  })
}
