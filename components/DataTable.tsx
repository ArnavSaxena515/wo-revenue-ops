'use client'

import { useMemo, useState, ReactNode } from 'react'
import { ArrowUp, ArrowDown, ChevronLeft, ChevronRight, Search } from 'lucide-react'

export interface Column<T> {
  key: string
  header: string
  sortValue?: (row: T) => string | number
  render: (row: T) => ReactNode
  searchValue?: (row: T) => string
  className?: string
}

interface Props<T> {
  rows: T[]
  columns: Column<T>[]
  rowKey: (row: T, i: number) => string
  searchPlaceholder?: string
  emptyMessage?: string
}

const PAGE_SIZE = 20

export function DataTable<T>({ rows, columns, rowKey, searchPlaceholder = 'Search...', emptyMessage = 'No records.' }: Props<T>) {
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(0)

  const filtered = useMemo(() => {
    if (!search) return rows
    const s = search.toLowerCase()
    return rows.filter(r => columns.some(c => {
      const v = c.searchValue ? c.searchValue(r) : String((r as Record<string, unknown>)[c.key] ?? '')
      return String(v).toLowerCase().includes(s)
    }))
  }, [rows, columns, search])

  const sorted = useMemo(() => {
    if (!sortKey) return filtered
    const col = columns.find(c => c.key === sortKey)
    if (!col) return filtered
    const arr = [...filtered]
    arr.sort((a, b) => {
      const va = col.sortValue ? col.sortValue(a) : String((a as Record<string, unknown>)[col.key] ?? '')
      const vb = col.sortValue ? col.sortValue(b) : String((b as Record<string, unknown>)[col.key] ?? '')
      if (va < vb) return sortDir === 'asc' ? -1 : 1
      if (va > vb) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return arr
  }, [filtered, sortKey, sortDir, columns])

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE))
  const curPage = Math.min(page, totalPages - 1)
  const pageRows = sorted.slice(curPage * PAGE_SIZE, (curPage + 1) * PAGE_SIZE)

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir(d => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="relative w-full max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0) }}
            placeholder={searchPlaceholder}
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20 focus:border-[#2563eb]"
          />
        </div>
        <div className="text-xs text-gray-500">
          Showing {sorted.length === 0 ? 0 : curPage * PAGE_SIZE + 1}–{Math.min((curPage + 1) * PAGE_SIZE, sorted.length)} of {sorted.length}
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                {columns.map(col => (
                  <th
                    key={col.key}
                    onClick={() => handleSort(col.key)}
                    className={`px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-gray-500 whitespace-nowrap cursor-pointer select-none hover:text-gray-900 ${col.className || ''}`}
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.header}
                      {sortKey === col.key && (
                        sortDir === 'asc' ? <ArrowUp size={10} /> : <ArrowDown size={10} />
                      )}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-10 text-center text-sm text-gray-400">
                    {emptyMessage}
                  </td>
                </tr>
              ) : pageRows.map((row, i) => (
                <tr key={rowKey(row, i)} className="hover:bg-gray-50 transition-colors fade-in">
                  {columns.map(col => (
                    <td key={col.key} className={`px-4 py-3 text-sm text-gray-800 whitespace-nowrap ${col.className || ''}`}>
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2 text-sm">
          <button
            onClick={() => setPage(p => Math.max(0, p - 1))}
            disabled={curPage === 0}
            className="flex items-center gap-1 px-3 py-1.5 rounded border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={14} /> Prev
          </button>
          <span className="text-gray-600">Page {curPage + 1} of {totalPages}</span>
          <button
            onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
            disabled={curPage >= totalPages - 1}
            className="flex items-center gap-1 px-3 py-1.5 rounded border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next <ChevronRight size={14} />
          </button>
        </div>
      )}
    </div>
  )
}
