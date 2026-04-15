import { NextRequest, NextResponse } from 'next/server'
import { redis, PREFIX, LAST_SYNCED_KEY } from '@/lib/redis'

type AnyRec = Record<string, unknown>

const DEBUG_LAST_BODY = 'wo:debug:last_body'
const DEBUG_LAST_META = 'wo:debug:last_meta'

function str(v: unknown): string | null {
  if (typeof v === 'string' && v.length > 0) return v
  if (typeof v === 'number') return String(v)
  return null
}

type RecType = 'customer' | 'contract' | 'invoice' | 'rev_rec' | 'unknown'

function detectType(r: AnyRec): RecType {
  // Rev rec: has performance-obligation + progress/recognized
  if ('performance-obligation' in r && ('recognized' in r || 'progress' in r)) return 'rev_rec'
  // Invoice: has invoice-number or invoice-date or (amount + balance)
  if ('invoice-number' in r || 'invoice-date' in r || ('amount' in r && 'balance' in r)) return 'invoice'
  // Contract: has contract-name or plan-name or billing-period or (status + customer-source-id + start-date)
  if ('contract-name' in r || 'plan-name' in r || 'billing-period' in r) return 'contract'
  if ('status' in r && 'customer-source-id' in r && 'start-date' in r) return 'contract'
  // Customer: has email or delinquent or (name + no customer-source-id)
  if ('email' in r || 'delinquent' in r) return 'customer'
  if ('name' in r && !('customer-source-id' in r)) return 'customer'
  return 'unknown'
}

function collectArrays(body: AnyRec): AnyRec[] {
  const out: AnyRec[] = []
  const push = (v: unknown) => {
    if (Array.isArray(v)) for (const x of v) if (x && typeof x === 'object') out.push(x as AnyRec)
  }
  // any array-valued top-level key
  for (const k of Object.keys(body)) push(body[k])
  // wrappers
  for (const wrap of ['data', 'result', 'payload', 'body']) {
    const w = body[wrap]
    if (w && typeof w === 'object' && !Array.isArray(w)) {
      for (const k of Object.keys(w as AnyRec)) push((w as AnyRec)[k])
    }
  }
  return out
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
  if (Array.isArray(body)) body = { records: body as unknown as AnyRec[] }

  // Pull explicit typed arrays first (backward-compat)
  const explicitCustomers = Array.isArray(body.customers) ? (body.customers as AnyRec[]) : []
  const explicitContracts = Array.isArray(body.contracts) ? (body.contracts as AnyRec[]) : []
  const explicitInvoices = Array.isArray(body.invoices) ? (body.invoices as AnyRec[]) : []
  const explicitRevRec = Array.isArray(body.revenue_recognition) ? (body.revenue_recognition as AnyRec[]) : []

  // Plus: auto-route anything else (including Refold's `bulk` array)
  const bulk = collectArrays(body).filter(
    (r) =>
      !explicitCustomers.includes(r) &&
      !explicitContracts.includes(r) &&
      !explicitInvoices.includes(r) &&
      !explicitRevRec.includes(r),
  )
  const autoCustomers: AnyRec[] = []
  const autoContracts: AnyRec[] = []
  const autoInvoices: AnyRec[] = []
  const autoRevRec: AnyRec[] = []
  const unknown: AnyRec[] = []
  for (const r of bulk) {
    switch (detectType(r)) {
      case 'customer': autoCustomers.push(r); break
      case 'contract': autoContracts.push(r); break
      case 'invoice': autoInvoices.push(r); break
      case 'rev_rec': autoRevRec.push(r); break
      default: unknown.push(r)
    }
  }

  const customers = [...explicitCustomers, ...autoCustomers]
  const contracts = [...explicitContracts, ...autoContracts]
  const invoices = [...explicitInvoices, ...autoInvoices]
  const revRec = [...explicitRevRec, ...autoRevRec]

  const writes: Promise<unknown>[] = []
  let wC = 0, wCt = 0, wI = 0, wR = 0
  const skipped: { type: string; reason: string; sample: AnyRec }[] = []
  const pushSkip = (t: string, reason: string, s: AnyRec) => { if (skipped.length < 5) skipped.push({ type: t, reason, sample: s }) }

  for (const c of customers) {
    const id = str(c['source-id']) || str(c.id)
    if (!id) { pushSkip('customer', 'no source-id', c); continue }
    writes.push(redis.set(PREFIX.customers + id, JSON.stringify(c))); wC++
  }
  for (const c of contracts) {
    const id = str(c['source-id']) || str(c.id)
    if (!id) { pushSkip('contract', 'no source-id', c); continue }
    writes.push(redis.set(PREFIX.contracts + id, JSON.stringify(c))); wCt++
  }
  for (const inv of invoices) {
    const id = str(inv['source-id']) || str(inv.id) || str(inv['invoice-number'])
    if (!id) { pushSkip('invoice', 'no source-id / invoice-number', inv); continue }
    writes.push(redis.set(PREFIX.invoices + id, JSON.stringify(inv))); wI++
  }
  for (const r of revRec) {
    const cid = str(r['customer-source-id'])
    const po = str(r['performance-obligation'])
    if (!cid || !po) { pushSkip('rev_rec', 'missing customer-source-id or performance-obligation', r); continue }
    writes.push(redis.set(`${PREFIX.revenue_recognition}${cid}:${po}`, JSON.stringify(r))); wR++
  }

  writes.push(redis.set(LAST_SYNCED_KEY, new Date().toISOString()))

  const meta = {
    receivedAt: new Date().toISOString(),
    topLevelKeys: Object.keys(body),
    autoRouted: {
      customers: autoCustomers.length,
      contracts: autoContracts.length,
      invoices: autoInvoices.length,
      revenue_recognition: autoRevRec.length,
      unknown: unknown.length,
    },
    seen: {
      customers: customers.length,
      contracts: contracts.length,
      invoices: invoices.length,
      revenue_recognition: revRec.length,
    },
    written: { customers: wC, contracts: wCt, invoices: wI, revenue_recognition: wR },
    skipped,
    unknownSample: unknown.slice(0, 3),
  }

  writes.push(redis.set(DEBUG_LAST_BODY, raw.slice(0, 20000)))
  writes.push(redis.set(DEBUG_LAST_META, JSON.stringify(meta)))

  await Promise.all(writes)

  console.log('[ingest]', JSON.stringify(meta))
  return NextResponse.json({ success: true, ...meta })
}
