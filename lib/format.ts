export function formatCurrency(v: string | number | undefined | null, ccy: string = 'USD'): string {
  const n = typeof v === 'string' ? parseFloat(v) : (v ?? 0)
  if (!isFinite(n as number)) return '$0.00'
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: ccy || 'USD' }).format(n as number)
  } catch {
    return `$${(n as number).toFixed(2)}`
  }
}

export function formatDate(iso: string | undefined | null): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (isNaN(d.getTime())) return String(iso)
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
}

export function formatDateTime(iso: string | undefined | null): string {
  if (!iso) return 'Never'
  const d = new Date(iso)
  if (isNaN(d.getTime())) return String(iso)
  return d.toLocaleString('en-US', {
    month: 'short', day: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}
