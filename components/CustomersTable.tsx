'use client'

import { Customer } from '@/lib/types'
import { DataTable, Column } from './DataTable'
import { CustomerStatusBadge, StripeBadge } from './StatusBadge'

export function CustomersTable({ rows }: { rows: Customer[] }) {
  const columns: Column<Customer>[] = [
    {
      key: 'name',
      header: 'Name',
      sortValue: (r) => r.name || '',
      render: (r) => (
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[#1a1a2e]">{r.name || '—'}</span>
          <StripeBadge />
        </div>
      ),
    },
    { key: 'email', header: 'Email', render: (r) => r.email || '—' },
    { key: 'phone', header: 'Phone', render: (r) => r.phone || '—' },
    { key: 'description', header: 'Description', render: (r) => (
      <span className="text-gray-600 line-clamp-1 max-w-xs inline-block">{r.description || '—'}</span>
    ) },
    { key: 'currency', header: 'Currency', render: (r) => r.currency || '—' },
    {
      key: 'delinquent',
      header: 'Status',
      sortValue: (r) => (r.delinquent ? 1 : 0),
      render: (r) => <CustomerStatusBadge delinquent={!!r.delinquent} />,
    },
  ]

  return (
    <DataTable
      rows={rows}
      columns={columns}
      rowKey={(r) => r['source-id']}
      searchPlaceholder="Search customers..."
      emptyMessage="No customers yet."
    />
  )
}
