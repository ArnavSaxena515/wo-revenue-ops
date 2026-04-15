import { NextResponse } from 'next/server'

const DEFAULT_URL = 'https://uat.refold.ai/api/v1/workflow/69df7514e4af17fa7b503b22/execute'
const DEFAULT_API_KEY = 'tk1f0332e3-101f-4b8e-91e1-899305a52620'

export async function POST() {
  const url = process.env.REFOLD_WEBHOOK_URL || DEFAULT_URL
  const apiKey = process.env.REFOLD_API_KEY || DEFAULT_API_KEY
  const linkedAccountId = process.env.REFOLD_LINKED_ACCOUNT_ID || 'cobalt_test_user'
  const slug = process.env.REFOLD_SLUG || 'Refo-988'
  const configId = process.env.REFOLD_CONFIG_ID || 'OPTIONAL'

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': apiKey,
        'linked_account_id': linkedAccountId,
        'slug': slug,
        'config_id': configId,
        'sync_execution': 'false',
      },
      body: JSON.stringify({}),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      return NextResponse.json(
        { status: 'error', message: `Refold returned ${res.status}`, details: data },
        { status: res.status },
      )
    }
    return NextResponse.json({ status: 'syncing', ...data })
  } catch (err) {
    return NextResponse.json({ status: 'error', message: String(err) }, { status: 500 })
  }
}
