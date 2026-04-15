import { Users, FileText, Receipt, TrendingUp } from 'lucide-react'
import { formatCurrency } from '@/lib/format'
import { Contract, Customer, Invoice, RevenueRecognition } from '@/lib/types'

export function SummaryCards({
  customers, contracts, invoices, revRec,
}: {
  customers: Customer[]
  contracts: Contract[]
  invoices: Invoice[]
  revRec: RevenueRecognition[]
}) {
  const activeContracts = contracts.filter(c => (c.status || '').toLowerCase() === 'active').length
  const recognized = revRec.reduce((s, r) => s + (parseFloat(r.recognized) || 0), 0)

  const cards = [
    { label: 'Total Customers', value: customers.length.toLocaleString(), icon: Users, accent: 'text-[#2563eb]' },
    { label: 'Active Contracts', value: activeContracts.toLocaleString(), icon: FileText, accent: 'text-emerald-600' },
    { label: 'Total Invoices', value: invoices.length.toLocaleString(), icon: Receipt, accent: 'text-[#1a1a2e]' },
    { label: 'Recognized Revenue', value: formatCurrency(recognized), icon: TrendingUp, accent: 'text-emerald-600' },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => {
        const Icon = c.icon
        return (
          <div key={c.label} className="bg-white rounded-lg border border-gray-200 p-5 transition-shadow hover:shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">{c.label}</span>
              <Icon size={16} className={c.accent} />
            </div>
            <div className="text-2xl font-bold text-[#1a1a2e] tabular-nums fade-in" key={c.value}>{c.value}</div>
          </div>
        )
      })}
    </div>
  )
}
