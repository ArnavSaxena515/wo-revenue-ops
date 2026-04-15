'use client'

import { Contract } from '@/lib/types'
import { DataTable, Column } from './DataTable'
import { ContractStatusBadge } from './StatusBadge'
import { formatDate } from '@/lib/format'
import { resolveCustomerName } from '@/lib/customerName'

export function ContractsTable({ rows, customerMap }: { rows: Contract[]; customerMap: Map<string, string> }) {
  const customerName = (r: Contract) => resolveCustomerName(r as unknown as Record<string, unknown>, customerMap)

  const columns: Column<Contract>[] = [
    {
      key: 'customer',
      header: 'Customer',
      sortValue: customerName,
      searchValue: customerName,
      render: (r) => <span className="font-semibold text-[#1a1a2e]">{customerName(r)}</span>,
    },
    { key: 'plan-name', header: 'Plan Name', sortValue: (r) => r['plan-name'] || '', render: (r) => r['plan-name'] || '—' },
    { key: 'billing-period', header: 'Billing Period', sortValue: (r) => r['billing-period'] || '', render: (r) => (
      <span className="capitalize">{r['billing-period'] || '—'}</span>
    ) },
    { key: 'start-date', header: 'Start Date', sortValue: (r) => r['start-date'] || '', render: (r) => formatDate(r['start-date']) },
    { key: 'end-date', header: 'End Date', sortValue: (r) => r['end-date'] || '', render: (r) => formatDate(r['end-date']) },
    { key: 'status', header: 'Status', sortValue: (r) => r.status || '', render: (r) => <ContractStatusBadge status={r.status} /> },
    { key: 'currency', header: 'Currency', render: () => 'USD' },
  ]

  return (
    <DataTable
      rows={rows}
      columns={columns}
      rowKey={(r) => r['source-id']}
      searchPlaceholder="Search contracts..."
      emptyMessage="No contracts yet."
    />
  )
}
