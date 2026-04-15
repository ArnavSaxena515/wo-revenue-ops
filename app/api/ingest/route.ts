import { NextRequest, NextResponse } from 'next/server'
import { redis, PREFIX, LAST_SYNCED_KEY } from '@/lib/redis'

type AnyRec = Record<string, unknown>

const DEBUG_LAST_BODY = 'wo:debug:last_body'
const DEBUG_LAST_META = 'wo:debug:last_meta'

// Try to find an array under several candidate keys (and inside `data`/`result`/`payload` wrappers)
function pickArray(body: AnyRec, candidates: string[]): AnyRec[] {
  const roots: AnyRec[] = [body]
  for (const wrap of ['data', 'result', 'payload', 'body', 'records']) {
    const v = body[wrap]
    if (v && typeof v === 'object' && !Array.isArray(v)) roots.push(v as AnyRec)
  }
  for (const root of roots) {
    for (const key of candidates) {
      const v = root[key]
      if (Array.isArray(v)) return v as AnyRec[]
    }
  }
  return []
}

function getId(r: AnyRec, keys: string[]): string | null {
  for (const k of keys) {
    const v = r[k]
    if (typeof v === 'string' && v.length > 0) return v
    if (typeof v === 'number') return String(v)
  }
  return null
}

export async function POST(req: NextRequest) {
  let body: AnyRec
  let raw: string
  try {
    raw = await req.text()
    body = raw ? JSON.parse(raw) : {}
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid JSON' }, { status: 400 })
  }

  // If body is an array, wrap it — Refold sometimes sends bare arrays
  if (Array.isArray(body)) body = { records: body as unknown as AnyRec[] }

  const customers = pickArray(body, ['customers', 'Customers', 'customer'])
  const contracts = pickArray(body, ['contracts', 'Contracts', 'subscriptions', 'contract'])
  const invoices = pickArray(body, ['invoices', 'Invoices', 'charges', 'invoice'])
  const revRec = pickArray(body, ['revenue_recognition', 'revenueRecognition', 'revenue-recognition', 'rev_rec', 'revenue'])

  const writes: Promise<unknown>[] = []
  let customersWritten = 0, contractsWritten = 0, invoicesWritten = 0, revRecWritten = 0
  const skipped: { type: string; reason: string; sample: AnyRec }[] = []

  for (const c of customers) {
    const id = getId(c, ['source-id', 'source_id', 'sourceId', 'id'])
    if (!id) { if (skipped.length < 5) skipped.push({ type: 'customer', reason: 'no source-id', sample: c }); continue }
    writes.push(redis.set(PREFIX.customers + id, JSON.stringify(c)))
    customersWritten++
  }
  for (const c of contracts) {
    const id = getId(c, ['source-id', 'source_id', 'sourceId', 'id'])
    if (!id) { if (skipped.length < 5) skipped.push({ type: 'contract', reason: 'no source-id', sample: c }); continue }
    writes.push(redis.set(PREFIX.contracts + id, JSON.stringify(c)))
    contractsWritten++
  }
  for (const inv of invoices) {
    const id = getId(inv, ['source-id', 'source_id', 'sourceId', 'id'])
    if (!id) { if (skipped.length < 5) skipped.push({ type: 'invoice', reason: 'no source-id', sample: inv }); continue }
    writes.push(redis.set(PREFIX.invoices + id, JSON.stringify(inv)))
    invoicesWritten++
  }
  for (const r of revRec) {
    const cid = getId(r, ['customer-source-id', 'customer_source_id', 'customerSourceId'])
    const po = getId(r, ['performance-obligation', 'performance_obligation', 'performanceObligation'])
    if (!cid || !po) { if (skipped.length < 5) skipped.push({ type: 'rev_rec', reason: 'missing customer-source-id or performance-obligation', sample: r }); continue }
    writes.push(redis.set(`${PREFIX.revenue_recognition}${cid}:${po}`, JSON.stringify(r)))
    revRecWritten++
  }

  writes.push(redis.set(LAST_SYNCED_KEY, new Date().toISOString()))

  // Debug: store raw body (truncated) + meta about what we saw
  const topLevelKeys = Object.keys(body)
  const arrayKeys: Record<string, number> = {}
  for (const k of topLevelKeys) {
    const v = body[k]
    if (Array.isArray(v)) arrayKeys[k] = v.length
  }
  const meta = {
    receivedAt: new Date().toISOString(),
    topLevelKeys,
    arrayKeys,
    counts: {
      customersSeen: customers.length,
      contractsSeen: contracts.length,
      invoicesSeen: invoices.length,
      revRecSeen: revRec.length,
    },
    written: {
      customers: customersWritten,
      contracts: contractsWritten,
      invoices: invoicesWritten,
      revenue_recognition: revRecWritten,
    },
    skipped,
  }

  writes.push(redis.set(DEBUG_LAST_BODY, raw.slice(0, 20000)))
  writes.push(redis.set(DEBUG_LAST_META, JSON.stringify(meta)))

  await Promise.all(writes)

  console.log('[ingest]', JSON.stringify(meta))

  return NextResponse.json({ success: true, ...meta })
}
