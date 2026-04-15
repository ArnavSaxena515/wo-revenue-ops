import React from 'react'

type Variant = 'green' | 'red' | 'amber' | 'gray' | 'blue' | 'purple' | 'darkred'

const VARIANT_CLASSES: Record<Variant, string> = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  red: 'bg-red-50 text-red-700 ring-red-600/20',
  amber: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  gray: 'bg-gray-100 text-gray-700 ring-gray-500/20',
  blue: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  purple: 'bg-purple-50 text-purple-700 ring-purple-600/20',
  darkred: 'bg-red-100 text-red-900 ring-red-800/30',
}

export function Badge({ variant = 'gray', children }: { variant?: Variant; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ring-1 ring-inset ${VARIANT_CLASSES[variant]}`}>
      {children}
    </span>
  )
}

export function CustomerStatusBadge({ delinquent }: { delinquent: boolean }) {
  return delinquent ? <Badge variant="red">Delinquent</Badge> : <Badge variant="green">Active</Badge>
}

export function ContractStatusBadge({ status }: { status: string }) {
  const s = (status || '').toLowerCase()
  if (s === 'active') return <Badge variant="green">Active</Badge>
  if (s === 'canceled' || s === 'cancelled') return <Badge variant="red">Canceled</Badge>
  if (s === 'past_due' || s === 'past due') return <Badge variant="amber">Past Due</Badge>
  return <Badge variant="gray">{status || '—'}</Badge>
}

export function InvoiceStatusBadge({ status }: { status: string }) {
  const s = (status || '').toLowerCase()
  if (s === 'paid') return <Badge variant="green">Paid</Badge>
  if (s === 'open') return <Badge variant="amber">Open</Badge>
  if (s === 'draft') return <Badge variant="gray">Draft</Badge>
  if (s === 'failed') return <Badge variant="red">Failed</Badge>
  if (s === 'refunded') return <Badge variant="purple">Refunded</Badge>
  return <Badge variant="gray">{status || '—'}</Badge>
}

export function TypeBadge({ type }: { type: string }) {
  const t = (type || '').toLowerCase()
  if (t === 'plan') return <Badge variant="blue">PLAN</Badge>
  if (t === 'addon' || t === 'add-on') return <Badge variant="purple">ADDON</Badge>
  return <Badge variant="gray">{(type || '').toUpperCase()}</Badge>
}

export function CollectabilityBadge({ value }: { value: string }) {
  const v = (value || '').toLowerCase()
  if (v === 'confirmed') return <Badge variant="green">Confirmed</Badge>
  if (v === 'pending') return <Badge variant="amber">Pending</Badge>
  if (v === 'at risk' || v === 'at-risk') return <Badge variant="red">At Risk</Badge>
  if (v === 'impaired') return <Badge variant="darkred">Impaired</Badge>
  return <Badge variant="gray">{value || '—'}</Badge>
}

export function StripeBadge() {
  return (
    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wider bg-[#635bff]/10 text-[#635bff] ring-1 ring-inset ring-[#635bff]/20">
      STRIPE
    </span>
  )
}
