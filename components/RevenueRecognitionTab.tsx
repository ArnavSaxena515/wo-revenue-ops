'use client'

import { RevenueRecognition } from '@/lib/types'
import { DataTable, Column } from './DataTable'
import { CollectabilityBadge, TypeBadge } from './StatusBadge'
import { ProgressBar } from './ProgressBar'
import { formatCurrency } from '@/lib/format'
import { resolveCustomerName } from '@/lib/customerName'

export function RevenueRecognitionTab({ rows, customerMap }: { rows: RevenueRecognition[]; customerMap: Map<string, string> }) {
  const customerName = (r: RevenueRecognition) =>
    resolveCustomerName(r as unknown as Record<string, unknown>, customerMap)
  const total = rows.reduce((s, r) => s + (parseFloat(r['total-value']) || 0), 0)
  const recognized = rows.reduce((s, r) => s + (parseFloat(r.recognized) || 0), 0)
  const deferred = rows.reduce((s, r) => s + (parseFloat(r.deferred) || 0), 0)
  const avgProgress = rows.length > 0 ? rows.reduce((s, r) => s + (Number(r.progress) || 0), 0) / rows.length : 0

  const cards = [
    { label: 'Total Contract Value', value: formatCurrency(total), className: 'text-[#1a1a2e]' },
    { label: 'Recognized to Date', value: formatCurrency(recognized), className: 'text-emerald-600' },
    { label: 'Deferred Revenue', value: formatCurrency(deferred), className: 'text-amber-600' },
    { label: 'Avg Recognition %', value: `${avgProgress.toFixed(1)}%`, className: 'text-[#2563eb]' },
  ]

  const columns: Column<RevenueRecognition>[] = [
    {
      key: 'customer', header: 'Customer',
      sortValue: customerName,
      searchValue: customerName,
      render: (r) => <span className="font-semibold text-[#1a1a2e]">{customerName(r)}</span>,
    },
    {
      key: 'performance-obligation', header: 'Performance Obligation',
      sortValue: (r) => r['performance-obligation'] || '',
      render: (r) => r['performance-obligation'] || '—',
    },
    {
      key: 'type', header: 'Type',
      sortValue: (r) => r.type || '',
      render: (r) => <TypeBadge type={r.type} />,
    },
    {
      key: 'total-value', header: 'Total Value',
      sortValue: (r) => parseFloat(r['total-value']) || 0,
      render: (r) => <span className="font-mono tabular-nums">{formatCurrency(r['total-value'], r.currency)}</span>,
    },
    {
      key: 'monthly-rev', header: 'Monthly Rev',
      sortValue: (r) => parseFloat(r['monthly-rev']) || 0,
      render: (r) => <span className="font-mono tabular-nums text-gray-600">{formatCurrency(r['monthly-rev'], r.currency)}</span>,
    },
    {
      key: 'recognized', header: 'Recognized',
      sortValue: (r) => parseFloat(r.recognized) || 0,
      render: (r) => <span className="font-mono tabular-nums text-emerald-700">{formatCurrency(r.recognized, r.currency)}</span>,
    },
    {
      key: 'deferred', header: 'Deferred',
      sortValue: (r) => parseFloat(r.deferred) || 0,
      render: (r) => <span className="font-mono tabular-nums text-amber-700">{formatCurrency(r.deferred, r.currency)}</span>,
    },
    {
      key: 'progress', header: 'Progress',
      sortValue: (r) => Number(r.progress) || 0,
      render: (r) => <ProgressBar value={Number(r.progress) || 0} />,
    },
    {
      key: 'collectability', header: 'Collectability',
      sortValue: (r) => r.collectability || '',
      render: (r) => <CollectabilityBadge value={r.collectability} />,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-lg border border-gray-200 p-5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-2">{c.label}</div>
            <div className={`text-2xl font-bold tabular-nums fade-in ${c.className}`} key={c.value}>{c.value}</div>
          </div>
        ))}
      </div>

      <DataTable
        rows={rows}
        columns={columns}
        rowKey={(r) => `${r['customer-source-id']}:${r['performance-obligation']}`}
        searchPlaceholder="Search revenue recognition..."
        emptyMessage="No revenue recognition records yet."
      />
    </div>
  )
}
