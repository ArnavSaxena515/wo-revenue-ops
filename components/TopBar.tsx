'use client'

import { Loader2, RefreshCw, Trash2 } from 'lucide-react'
import { formatDateTime } from '@/lib/format'
import { useState } from 'react'

export function TopBar({
  syncing, lastSynced, onSync, onReset,
}: {
  syncing: boolean
  lastSynced: string | null
  onSync: () => void
  onReset: () => void
}) {
  const [confirmReset, setConfirmReset] = useState(false)

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded bg-[#1a1a2e] flex items-center justify-center">
            <span className="text-white font-black text-sm">W</span>
          </div>
          <div>
            <div className="text-lg font-bold text-[#1a1a2e] tracking-tight leading-none">WideOrbit</div>
            <div className="text-[10px] uppercase tracking-wider text-gray-500 font-semibold mt-0.5">Revenue Ops</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:block text-right">
            <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">Last Synced</div>
            <div className="text-xs text-gray-700 font-medium">{formatDateTime(lastSynced)}</div>
          </div>
          <button
            onClick={onSync}
            disabled={syncing}
            className="flex items-center gap-2 px-4 py-2 bg-[#1a1a2e] text-white text-sm font-semibold rounded-md hover:bg-[#2a2a42] disabled:opacity-70 transition-colors"
          >
            {syncing ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
            {syncing ? 'Syncing...' : 'Sync from Stripe'}
          </button>
          <button
            onClick={() => setConfirmReset(true)}
            className="flex items-center gap-1 px-2 py-2 text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
          >
            <Trash2 size={12} /> Reset
          </button>
        </div>
      </div>

      {confirmReset && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50" onClick={() => setConfirmReset(false)}>
          <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4 border border-gray-200 shadow-xl" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-[#1a1a2e] mb-2">Clear all synced data?</h3>
            <p className="text-sm text-gray-600 mb-6">This will delete all customers, contracts, invoices, and revenue recognition records from Redis. This cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmReset(false)} className="px-4 py-2 text-sm font-semibold text-gray-600 hover:text-gray-900 rounded-md">Cancel</button>
              <button
                onClick={() => { onReset(); setConfirmReset(false) }}
                className="px-4 py-2 text-sm font-semibold bg-red-600 text-white rounded-md hover:bg-red-700"
              >Confirm Reset</button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
