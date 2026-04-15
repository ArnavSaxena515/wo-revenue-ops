import { NextResponse } from 'next/server'

export async function POST() {
  const url = process.env.REFOLD_WEBHOOK_URL
  if (!url) {
    return NextResponse.json({ status: 'error', message: 'REFOLD_WEBHOOK_URL not configured' }, { status: 400 })
  }
  try {
    // Fire-and-forget; don't block on Refold's response
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    }).catch((e) => console.error('Refold webhook error:', e))
    return NextResponse.json({ status: 'syncing' })
  } catch (err) {
    return NextResponse.json({ status: 'error', message: String(err) }, { status: 500 })
  }
}
