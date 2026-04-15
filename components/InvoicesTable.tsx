'use client'

import { Customer, Invoice } from '@/lib/types'
import { DataTable, Column } from './DataTable'
import { InvoiceStatusBadge, StripeBadge } from './StatusBadge'
import { formatCurrency, formatDate } from '@/lib/format'
import { buildCustomerMap, resolveCustomerName } from '@/lib/customerName'

export function InvoicesTable({ rows, customers }: { rows: Invoice[]; customers: Customer[] }) {
  const customerMap = buildCustomerMap(customers)
  const emailMap = new Map<string, string>()
  for (const c of customers) {
    if (c.email) emailMap.set(c['source-id'], c.email)
  }

  const customerLabel = (r: Invoice) => {
    const resolved = resolveCustomerName(r as unknown as Record<string, unknown>, customerMap)
    // If resolved is just the raw source-id (no name found), prefer email
    if (resolved && resolved !== '—' && resolved !== r['customer-source-id']) return resolved
    const email = emailMap.get(r['customer-source-id'])
    if (email) return email
    return resolved || '—'
  }

  const columns: Column<Invoice>[] = [
    {
      key: 'invoice-number',
      header: 'Invoice #',
      sortValue: (r) => r['invoice-number'] || '',
      render: (r) => (
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold text-[#1a1a2e]">{r['invoice-number'] || '—'}</span>
          <StripeBadge />
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Customer',
      sortValue: customerLabel,
      searchValue: customerLabel,
      render: (r) => customerLabel(r),
    },
    {
      key: 'amount', header: 'Amount',
      sortValue: (r) => parseFloat(r.amount) || 0,
      render: (r) => <span className="font-mono tabular-nums">{formatCurrency(r.amount, r.currency)}</span>,
    },
    {
      key: 'balance', header: 'Balance',
      sortValue: (r) => parseFloat(r.balance) || 0,
      render: (r) => <span className="font-mono tabular-nums text-gray-600">{formatCurrency(r.balance, r.currency)}</span>,
    },
    { key: 'status', header: 'Status', sortValue: (r) => r.status || '', render: (r) => <InvoiceStatusBadge status={r.status} /> },
    { key: 'invoice-date', header: 'Invoice Date', sortValue: (r) => r['invoice-date'] || '', render: (r) => formatDate(r['invoice-date']) },
    { key: 'due-date', header: 'Due Date', sortValue: (r) => r['due-date'] || '', render: (r) => formatDate(r['due-date']) },
    { key: 'currency', header: 'Currency', render: (r) => r.currency || '—' },
  ]

  return (
    <DataTable
      rows={rows}
      columns={columns}
      rowKey={(r) => r['source-id']}
      searchPlaceholder="Search invoices..."
      emptyMessage="No invoices yet."
    />
  )
}
