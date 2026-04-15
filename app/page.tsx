'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Users, FileText, Receipt, TrendingUp, Database } from 'lucide-react'
import { TopBar } from '@/components/TopBar'
import { SummaryCards } from '@/components/SummaryCards'
import { CustomersTable } from '@/components/CustomersTable'
import { ContractsTable } from '@/components/ContractsTable'
import { InvoicesTable } from '@/components/InvoicesTable'
import { RevenueRecognitionTab } from '@/components/RevenueRecognitionTab'
import { DataResponse } from '@/lib/types'

type Tab = 'customers' | 'contracts' | 'invoices' | 'revenue'

const TABS: { id: Tab; label: string; icon: typeof Users }[] = [
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'contracts', label: 'Contracts', icon: FileText },
  { id: 'invoices', label: 'Invoices', icon: Receipt },
  { id: 'revenue', label: 'Revenue Recognition', icon: TrendingUp },
]

const EMPTY: DataResponse = {
  customers: [], contracts: [], invoices: [], revenue_recognition: [], last_synced: null,
}

export default function Page() {
  const [data, setData] = useState<DataResponse>(EMPTY)
  const [loading, setLoading] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [tab, setTab] = useState<Tab>('customers')
  const lastSeenRef = useRef<string | null>(null)
  const syncStartRef = useRef<number | null>(null)

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('/api/data', { cache: 'no-store' })
      const json = (await res.json()) as DataResponse
      setData({
        customers: json.customers || [],
        contracts: json.contracts || [],
        invoices: json.invoices || [],
        revenue_recognition: json.revenue_recognition || [],
        last_synced: json.last_synced || null,
      })
      if (json.last_synced) lastSeenRef.current = json.last_synced
    } catch (e) {
      console.error('fetchData failed:', e)
    } finally {
      setLoading(false)
    }
  }, [])

  // Continuous status polling every 5s — checks for new data regardless of sync button
  useEffect(() => {
    let cancelled = false
    const checkStatus = async () => {
      try {
        const res = await fetch('/api/status', { cache: 'no-store' })
        const { last_updated } = (await res.json()) as { last_updated: string | null }
        if (cancelled) return
        if (last_updated && last_updated !== lastSeenRef.current) {
          lastSeenRef.current = last_updated
          await fetchData()
          // If we were mid-sync, mark it complete once fresh data arrives
          if (syncStartRef.current) {
            setSyncing(false)
            syncStartRef.current = null
          }
        } else if (syncStartRef.current && Date.now() - syncStartRef.current > 90000) {
          // Safety: clear spinner after 90s even if no new data
          setSyncing(false)
          syncStartRef.current = null
        }
      } catch (e) {
        console.error('status poll failed:', e)
      }
    }
    // Initial data load then start status polling
    fetchData().then(() => { if (!cancelled) checkStatus() })
    const id = setInterval(checkStatus, 5000)
    return () => { cancelled = true; clearInterval(id) }
  }, [fetchData])

  const handleSync = async () => {
    setSyncing(true)
    syncStartRef.current = Date.now()
    try {
      await fetch('/api/sync', { method: 'POST' })
    } catch (e) {
      console.error('sync failed:', e)
      setSyncing(false)
      syncStartRef.current = null
    }
    // No burst polling — the continuous 5s status poll will pick up new data automatically
  }

  const handleReset = async () => {
    await fetch('/api/reset', { method: 'POST' })
    lastSeenRef.current = null
    syncStartRef.current = null
    setSyncing(false)
    setData(EMPTY)
    fetchData()
  }

  const customerMap = useMemo(() => {
    const m = new Map<string, string>()
    for (const c of data.customers) m.set(c['source-id'], c.name)
    return m
  }, [data.customers])

  const totalRecords =
    data.customers.length + data.contracts.length + data.invoices.length + data.revenue_recognition.length

  return (
    <div className="min-h-screen bg-[#f7f8fa]">
      <TopBar
        syncing={syncing}
        lastSynced={data.last_synced}
        onSync={handleSync}
        onReset={handleReset}
      />

      <main className="max-w-7xl mx-auto px-6 py-6 space-y-6">
        <SummaryCards
          customers={data.customers}
          contracts={data.contracts}
          invoices={data.invoices}
          revRec={data.revenue_recognition}
        />

        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <nav className="flex border-b border-gray-200 overflow-x-auto">
            {TABS.map((t) => {
              const Icon = t.icon
              const active = tab === t.id
              const count =
                t.id === 'customers' ? data.customers.length :
                t.id === 'contracts' ? data.contracts.length :
                t.id === 'invoices' ? data.invoices.length :
                data.revenue_recognition.length
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                    active
                      ? 'border-[#2563eb] text-[#2563eb]'
                      : 'border-transparent text-gray-500 hover:text-[#1a1a2e] hover:bg-gray-50'
                  }`}
                >
                  <Icon size={14} />
                  {t.label}
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${active ? 'bg-[#2563eb]/10 text-[#2563eb]' : 'bg-gray-100 text-gray-600'}`}>
                    {count}
                  </span>
                </button>
              )
            })}
          </nav>

          <div className="p-5">
            {loading ? (
              <div className="py-16 text-center text-sm text-gray-400">Loading...</div>
            ) : totalRecords === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <Database size={40} className="text-gray-300 mb-4" />
                <h2 className="text-base font-semibold text-[#1a1a2e] mb-1">No data synced yet</h2>
                <p className="text-sm text-gray-500">Click Sync to pull from Stripe.</p>
              </div>
            ) : (
              <>
                {tab === 'customers' && <CustomersTable rows={data.customers} />}
                {tab === 'contracts' && <ContractsTable rows={data.contracts} customerMap={customerMap} />}
                {tab === 'invoices' && <InvoicesTable rows={data.invoices} customers={data.customers} />}
                {tab === 'revenue' && <RevenueRecognitionTab rows={data.revenue_recognition} customerMap={customerMap} />}
              </>
            )}
          </div>
        </div>

        <footer className="text-center text-[11px] text-gray-400 py-4">
          WO Revenue Ops · Powered by Refold
        </footer>
      </main>
    </div>
  )
}
