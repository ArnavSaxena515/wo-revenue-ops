import { Customer } from './types'

function nonEmpty(v: unknown): string | null {
  if (typeof v !== 'string') return null
  const t = v.trim()
  return t.length > 0 ? t : null
}

export function buildCustomerMap(customers: Customer[]): Map<string, string> {
  const m = new Map<string, string>()
  for (const c of customers) {
    const id = c['source-id']
    const name = nonEmpty(c.name)
    if (id && name) m.set(id, name)
  }
  return m
}

// Resolve to human-readable customer name:
// 1. Record's own `customer-name` / `customer` field
// 2. Customer lookup by source-id
// 3. Fallback to raw source-id
export function resolveCustomerName(
  record: Record<string, unknown>,
  customerMap: Map<string, string>,
): string {
  const direct =
    nonEmpty(record['customer-name']) ||
    nonEmpty(record['customerName']) ||
    nonEmpty(record['customer'])
  if (direct) return direct
  const cid = nonEmpty(record['customer-source-id']) || nonEmpty(record['customer_source_id'])
  if (cid) {
    const mapped = customerMap.get(cid)
    if (mapped) return mapped
    return cid
  }
  return '—'
}
