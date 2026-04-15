# WO Revenue Ops

Enterprise revenue operations dashboard for WideOrbit. Pulls Stripe billing data via Refold webhook workflow, stores in Upstash Redis, live-updates via 3s polling.

## Setup

```bash
npm install
cp .env.local.example .env.local
# fill in UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN, REFOLD_WEBHOOK_URL
npm run dev
```

## API

- `POST /api/ingest` — upsert `{ customers?, contracts?, invoices?, revenue_recognition? }`
- `GET /api/data` — returns grouped records + `last_synced`
- `POST /api/sync` — triggers Refold workflow
- `POST /api/reset` — clears all `wo:*` keys

## Redis keys

- `wo:customers:{source-id}`
- `wo:contracts:{source-id}`
- `wo:invoices:{source-id}`
- `wo:revenue_recognition:{customer-source-id}:{performance-obligation}`
- `wo:meta:last_synced`
