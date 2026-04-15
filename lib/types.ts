export interface Customer {
  source: string
  'source-id': string
  name: string
  email: string
  phone: string
  description: string
  currency: string
  delinquent: boolean
}

export interface Contract {
  source: string
  'source-id': string
  'contract-name': string
  'customer-source-id': string
  'customer-name'?: string
  'plan-name': string
  'start-date': string
  'end-date': string
  status: string
  'billing-period': string
  bulk?: string
}

export interface Invoice {
  source: string
  'source-id': string
  'invoice-number': string
  'customer-source-id': string
  'customer-name'?: string
  amount: string
  balance: string
  status: string
  'invoice-date': string
  'due-date': string
  currency: string
  bulk?: string
}

export interface RevenueRecognition {
  source: string
  customer: string
  'customer-source-id': string
  'performance-obligation': string
  type: string
  'total-value': string
  'monthly-rev': string
  recognized: string
  deferred: string
  progress: number
  collectability: string
  'start-date': string
  'end-date': string
  currency: string
  bulk?: string
}

export interface DataResponse {
  customers: Customer[]
  contracts: Contract[]
  invoices: Invoice[]
  revenue_recognition: RevenueRecognition[]
  last_synced: string | null
}
