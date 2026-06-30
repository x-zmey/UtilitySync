import { randomDelay } from './utils'
import type {
  Property, UtilityAccount, Bill, Exception, ExceptionNote,
  WorkQueueItem, TeamMember, DashboardStats,
  UtilityType, AccountStatus, ExceptionType, ExceptionPriority,
  ExceptionStatus, TaskStatus
} from './types'

const STORAGE_KEYS = {
  properties: 'us_properties',
  accounts: 'us_accounts',
  bills: 'us_bills',
  exceptions: 'us_exceptions',
  workQueue: 'us_work_queue',
  team: 'us_team',
  initialized: 'us_initialized',
} as const

function uid(): string {
  return Math.random().toString(36).slice(2, 11)
}

// ── Seed Data ──────────────────────────────────────────────

const seedProperties: Property[] = [
  { id: 'p1', name: 'Oakwood Apartments', address: '1420 Oakwood Blvd', city: 'Dallas', state: 'TX', zip: '75201', units: 48, occupied: 44, propertyManager: 'Sarah Chen', region: 'Southwest' },
  { id: 'p2', name: 'Riverside Commons', address: '880 River Rd', city: 'Austin', state: 'TX', zip: '78701', units: 120, occupied: 112, propertyManager: 'Marcus Williams', region: 'Southwest' },
  { id: 'p3', name: 'Pinecrest Village', address: '3200 Pine St', city: 'Denver', state: 'CO', zip: '80202', units: 64, occupied: 58, propertyManager: 'Laura Nguyen', region: 'Mountain' },
  { id: 'p4', name: 'Harbor View Towers', address: '500 Harbor Dr', city: 'San Diego', state: 'CA', zip: '92101', units: 200, occupied: 189, propertyManager: 'James Rodriguez', region: 'Pacific' },
  { id: 'p5', name: 'Maple Court', address: '720 Maple Ave', city: 'Portland', state: 'OR', zip: '97201', units: 36, occupied: 33, propertyManager: 'Emily Foster', region: 'Pacific' },
  { id: 'p6', name: 'Summit Ridge', address: '1100 Summit Pkwy', city: 'Phoenix', state: 'AZ', zip: '85001', units: 88, occupied: 79, propertyManager: 'David Park', region: 'Southwest' },
  { id: 'p7', name: 'Lakewood Estates', address: '4500 Lake Shore Dr', city: 'Chicago', state: 'IL', zip: '60601', units: 156, occupied: 148, propertyManager: 'Michelle Torres', region: 'Midwest' },
  { id: 'p8', name: 'Brookstone Place', address: '290 Brook Ln', city: 'Nashville', state: 'TN', zip: '37201', units: 72, occupied: 67, propertyManager: 'Robert Kim', region: 'Southeast' },
  { id: 'p9', name: 'The Meridian', address: '1800 Meridian St', city: 'Miami', state: 'FL', zip: '33101', units: 180, occupied: 170, propertyManager: 'Ana Gutierrez', region: 'Southeast' },
  { id: 'p10', name: 'Willow Creek Residences', address: '650 Willow Way', city: 'Seattle', state: 'WA', zip: '98101', units: 96, occupied: 90, propertyManager: 'Kevin O\'Brien', region: 'Pacific' },
  { id: 'p11', name: 'Cedar Heights', address: '2100 Cedar Blvd', city: 'Atlanta', state: 'GA', zip: '30301', units: 110, occupied: 98, propertyManager: 'Jasmine Carter', region: 'Southeast' },
  { id: 'p12', name: 'Grandview Terrace', address: '3750 Grand Ave', city: 'Minneapolis', state: 'MN', zip: '55401', units: 42, occupied: 40, propertyManager: 'Thomas Anderson', region: 'Midwest' },
]

const providers: Record<UtilityType, string[]> = {
  electric: ['TXU Energy', 'Pacific Gas & Electric', 'Duke Energy', 'Xcel Energy', 'ComEd', 'Florida Power & Light'],
  gas: ['Atmos Energy', 'CenterPoint Energy', 'Piedmont Natural Gas', 'Xcel Energy', 'Peoples Gas'],
  water: ['Dallas Water Utilities', 'Austin Water', 'Denver Water', 'Portland Water Bureau', 'Seattle Public Utilities'],
  sewer: ['City Sewer Services', 'Metro Wastewater', 'Regional Sewer District'],
  trash: ['Waste Management', 'Republic Services', 'Waste Connections'],
  internet: ['Comcast Business', 'AT&T Fiber', 'Spectrum Business', 'CenturyLink'],
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function generateAccounts(): UtilityAccount[] {
  const accounts: UtilityAccount[] = []
  const types: UtilityType[] = ['electric', 'gas', 'water', 'sewer', 'trash', 'internet']
  const statuses: AccountStatus[] = ['active', 'active', 'active', 'active', 'pending_setup', 'pending_closure', 'suspended']

  for (const prop of seedProperties) {
    const numAccounts = 3 + Math.floor(Math.random() * 4)
    const usedTypes = new Set<UtilityType>()
    for (let i = 0; i < numAccounts; i++) {
      let type: UtilityType
      do { type = pickRandom(types) } while (usedTypes.has(type) && usedTypes.size < types.length)
      usedTypes.add(type)

      const status = pickRandom(statuses)
      const inOps = Math.random() > 0.1
      const inAcct = Math.random() > 0.15
      const lastBillAmt = Math.round((50 + Math.random() * 800) * 100) / 100
      const daysAgo = Math.floor(Math.random() * 60)

      accounts.push({
        id: uid(),
        propertyId: prop.id,
        accountNumber: `${type.slice(0, 2).toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`,
        utilityType: type,
        provider: pickRandom(providers[type]),
        status,
        autopay: Math.random() > 0.35,
        ebill: Math.random() > 0.3,
        monthlyAvg: Math.round((80 + Math.random() * 500) * 100) / 100,
        lastBillDate: status === 'pending_setup' ? null : new Date(Date.now() - daysAgo * 86400000).toISOString(),
        lastBillAmount: status === 'pending_setup' ? null : lastBillAmt,
        inOpsSystem: inOps,
        inAcctSystem: inAcct,
        createdAt: new Date(Date.now() - (180 + Math.floor(Math.random() * 365)) * 86400000).toISOString(),
      })
    }
  }
  return accounts
}

function generateBills(accounts: UtilityAccount[]): Bill[] {
  const bills: Bill[] = []
  const activeAccounts = accounts.filter(a => a.status === 'active' && a.lastBillDate)

  for (const acct of activeAccounts) {
    const numBills = 2 + Math.floor(Math.random() * 4)
    for (let i = 0; i < numBills; i++) {
      const daysBack = i * 30 + Math.floor(Math.random() * 10)
      const periodEnd = new Date(Date.now() - daysBack * 86400000)
      const periodStart = new Date(periodEnd.getTime() - 30 * 86400000)
      const dueDate = new Date(periodEnd.getTime() + 15 * 86400000)
      const amount = Math.round((acct.monthlyAvg * (0.8 + Math.random() * 0.4)) * 100) / 100
      const isPast = dueDate.getTime() < Date.now()

      bills.push({
        id: uid(),
        accountId: acct.id,
        propertyId: acct.propertyId,
        amount,
        dueDate: dueDate.toISOString(),
        periodStart: periodStart.toISOString(),
        periodEnd: periodEnd.toISOString(),
        status: isPast ? (Math.random() > 0.15 ? 'paid' : 'overdue') : 'pending',
        receivedDate: new Date(periodEnd.getTime() + 3 * 86400000).toISOString(),
      })
    }
  }
  return bills
}

function generateExceptions(accounts: UtilityAccount[]): Exception[] {
  const exceptionData: Array<{ type: ExceptionType; title: string; desc: string }> = [
    { type: 'sync_mismatch', title: 'Account exists in Ops but not in Accounting', desc: 'Utility account found in operations system but missing from accounting system. Needs reconciliation.' },
    { type: 'sync_mismatch', title: 'Account exists in Accounting but not in Ops', desc: 'Account recorded in accounting system but not tracked in operations. Verify if account is still active.' },
    { type: 'missing_bill', title: 'No bill received for 45+ days', desc: 'Expected monthly bill has not been received. Contact provider to verify billing status.' },
    { type: 'missing_bill', title: 'Bill amount significantly higher than average', desc: 'Latest bill amount exceeds 3-month average by more than 40%. Review for meter issues or rate changes.' },
    { type: 'occupancy_change', title: 'Unit vacated - account closure needed', desc: 'Unit marked as vacated in property management. Utility account needs to be transferred or closed.' },
    { type: 'occupancy_change', title: 'New move-in - account setup required', desc: 'New tenant move-in scheduled. Utility accounts need to be set up or transferred.' },
    { type: 'autopay_failure', title: 'Autopay enrollment failed', desc: 'Attempted to enroll account in autopay but received rejection from provider. Manual payment needed.' },
    { type: 'autopay_failure', title: 'Autopay payment declined', desc: 'Scheduled autopay payment was declined by payment processor. Update payment method.' },
    { type: 'duplicate_account', title: 'Potential duplicate account detected', desc: 'Two accounts with similar details found for the same property. Review and merge or close duplicate.' },
    { type: 'rate_anomaly', title: 'Rate change detected on electric account', desc: 'Provider rate increased by 18% compared to previous billing period. Verify if rate change is legitimate.' },
    { type: 'missing_bill', title: 'E-bill delivery failure', desc: 'Electronic bill delivery bounced. Email address may need updating with the provider.' },
    { type: 'sync_mismatch', title: 'Account number mismatch between systems', desc: 'Account number differs between operations and accounting systems. Correct in one system.' },
  ]

  const priorities: ExceptionPriority[] = ['critical', 'high', 'medium', 'low']
  const statuses: ExceptionStatus[] = ['open', 'open', 'open', 'in_progress', 'in_progress', 'resolved']
  const team = ['Sarah Chen', 'Marcus Williams', 'Laura Nguyen', 'David Park', 'Michelle Torres']

  return exceptionData.map((ex, i) => {
    const acct = accounts[i % accounts.length]
    const status = pickRandom(statuses)
    const daysAgo = Math.floor(Math.random() * 30)
    return {
      id: uid(),
      accountId: acct.id,
      propertyId: acct.propertyId,
      type: ex.type,
      priority: pickRandom(priorities),
      status,
      title: ex.title,
      description: ex.desc,
      assignedTo: status === 'open' ? (Math.random() > 0.5 ? pickRandom(team) : null) : pickRandom(team),
      createdAt: new Date(Date.now() - daysAgo * 86400000).toISOString(),
      updatedAt: new Date(Date.now() - Math.floor(daysAgo / 2) * 86400000).toISOString(),
      notes: status !== 'open' ? [{
        id: uid(),
        author: pickRandom(team),
        text: 'Investigating this issue. Contacted the utility provider for details.',
        createdAt: new Date(Date.now() - Math.floor(daysAgo / 2) * 86400000).toISOString(),
      }] : [],
    }
  })
}

function generateWorkQueue(exceptions: Exception[]): WorkQueueItem[] {
  const categories = ['Account Setup', 'Account Closure', 'Bill Review', 'Data Sync', 'Provider Contact', 'Payment Issue']
  const team = ['Sarah Chen', 'Marcus Williams', 'Laura Nguyen', 'David Park', 'Michelle Torres']
  const taskStatuses: TaskStatus[] = ['pending', 'pending', 'in_progress', 'completed', 'blocked']

  const items: WorkQueueItem[] = exceptions.slice(0, 8).map(ex => {
    const status = pickRandom(taskStatuses)
    const daysUntilDue = Math.floor(Math.random() * 14) - 3
    return {
      id: uid(),
      exceptionId: ex.id,
      title: `Resolve: ${ex.title}`,
      description: ex.description,
      status,
      assignedTo: ex.assignedTo || pickRandom(team),
      dueDate: new Date(Date.now() + daysUntilDue * 86400000).toISOString(),
      priority: ex.priority,
      category: pickRandom(categories),
      createdAt: ex.createdAt,
      completedAt: status === 'completed' ? new Date().toISOString() : null,
    }
  })

  const additionalTasks: Array<{ title: string; desc: string; cat: string }> = [
    { title: 'Set up water account for Brookstone Place Unit 4B', desc: 'New tenant moving in July 1. Need to establish water service.', cat: 'Account Setup' },
    { title: 'Close gas account at Maple Court Unit 12A', desc: 'Tenant vacated June 15. Gas account needs to be closed or transferred.', cat: 'Account Closure' },
    { title: 'Update autopay for Harbor View electric', desc: 'Credit card on file expired. Need new payment method from property manager.', cat: 'Payment Issue' },
    { title: 'Reconcile trash service billing for Summit Ridge', desc: 'Waste Management changed account structure. Need to update both systems.', cat: 'Data Sync' },
    { title: 'Contact Xcel Energy re: Pinecrest rate schedule', desc: 'Verify commercial vs residential rate applied to common area meters.', cat: 'Provider Contact' },
  ]

  for (const task of additionalTasks) {
    const status = pickRandom(taskStatuses)
    items.push({
      id: uid(),
      exceptionId: null,
      title: task.title,
      description: task.desc,
      status,
      assignedTo: pickRandom(team),
      dueDate: new Date(Date.now() + Math.floor(Math.random() * 14) * 86400000).toISOString(),
      priority: pickRandom(['high', 'medium', 'low'] as ExceptionPriority[]),
      category: task.cat,
      createdAt: new Date(Date.now() - Math.floor(Math.random() * 10) * 86400000).toISOString(),
      completedAt: status === 'completed' ? new Date().toISOString() : null,
    })
  }

  return items
}

const seedTeam: TeamMember[] = [
  { id: 't1', name: 'Sarah Chen', email: 'sarah.chen@utilsync.com', role: 'Operations Manager', avatar: 'SC' },
  { id: 't2', name: 'Marcus Williams', email: 'marcus.w@utilsync.com', role: 'Utility Coordinator', avatar: 'MW' },
  { id: 't3', name: 'Laura Nguyen', email: 'laura.n@utilsync.com', role: 'Billing Analyst', avatar: 'LN' },
  { id: 't4', name: 'David Park', email: 'david.p@utilsync.com', role: 'Account Specialist', avatar: 'DP' },
  { id: 't5', name: 'Michelle Torres', email: 'michelle.t@utilsync.com', role: 'Operations Lead', avatar: 'MT' },
  { id: 't6', name: 'Robert Kim', email: 'robert.k@utilsync.com', role: 'Data Analyst', avatar: 'RK' },
]

// ── Storage Helpers ────────────────────────────────────────

function getStore<T>(key: string): T[] {
  const raw = localStorage.getItem(key)
  return raw ? JSON.parse(raw) : []
}

function setStore<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data))
}

function initializeData(): void {
  if (localStorage.getItem(STORAGE_KEYS.initialized)) return
  const accounts = generateAccounts()
  const bills = generateBills(accounts)
  const exceptions = generateExceptions(accounts)
  const workQueue = generateWorkQueue(exceptions)

  setStore(STORAGE_KEYS.properties, seedProperties)
  setStore(STORAGE_KEYS.accounts, accounts)
  setStore(STORAGE_KEYS.bills, bills)
  setStore(STORAGE_KEYS.exceptions, exceptions)
  setStore(STORAGE_KEYS.workQueue, workQueue)
  setStore(STORAGE_KEYS.team, seedTeam)
  localStorage.setItem(STORAGE_KEYS.initialized, 'true')
}

initializeData()

// ── API Functions ──────────────────────────────────────────

// Properties
export async function getProperties(): Promise<Property[]> {
  await randomDelay()
  return getStore<Property>(STORAGE_KEYS.properties)
}

export async function getProperty(id: string): Promise<Property | undefined> {
  await randomDelay()
  return getStore<Property>(STORAGE_KEYS.properties).find(p => p.id === id)
}

// Accounts
export async function getAccounts(): Promise<UtilityAccount[]> {
  await randomDelay()
  return getStore<UtilityAccount>(STORAGE_KEYS.accounts)
}

export async function getAccountsByProperty(propertyId: string): Promise<UtilityAccount[]> {
  await randomDelay()
  return getStore<UtilityAccount>(STORAGE_KEYS.accounts).filter(a => a.propertyId === propertyId)
}

export async function getAccount(id: string): Promise<UtilityAccount | undefined> {
  await randomDelay()
  return getStore<UtilityAccount>(STORAGE_KEYS.accounts).find(a => a.id === id)
}

export async function updateAccount(id: string, updates: Partial<UtilityAccount>): Promise<UtilityAccount> {
  await randomDelay()
  const accounts = getStore<UtilityAccount>(STORAGE_KEYS.accounts)
  const idx = accounts.findIndex(a => a.id === id)
  if (idx === -1) throw new Error('Account not found')
  accounts[idx] = { ...accounts[idx], ...updates }
  setStore(STORAGE_KEYS.accounts, accounts)
  return accounts[idx]
}

export async function createAccount(data: Omit<UtilityAccount, 'id' | 'createdAt'>): Promise<UtilityAccount> {
  await randomDelay()
  const accounts = getStore<UtilityAccount>(STORAGE_KEYS.accounts)
  const account: UtilityAccount = { ...data, id: uid(), createdAt: new Date().toISOString() }
  accounts.push(account)
  setStore(STORAGE_KEYS.accounts, accounts)
  return account
}

// Bills
export async function getBills(): Promise<Bill[]> {
  await randomDelay()
  return getStore<Bill>(STORAGE_KEYS.bills)
}

export async function getBillsByAccount(accountId: string): Promise<Bill[]> {
  await randomDelay()
  return getStore<Bill>(STORAGE_KEYS.bills).filter(b => b.accountId === accountId)
}

export async function updateBill(id: string, updates: Partial<Bill>): Promise<Bill> {
  await randomDelay()
  const bills = getStore<Bill>(STORAGE_KEYS.bills)
  const idx = bills.findIndex(b => b.id === id)
  if (idx === -1) throw new Error('Bill not found')
  bills[idx] = { ...bills[idx], ...updates }
  setStore(STORAGE_KEYS.bills, bills)
  return bills[idx]
}

// Exceptions
export async function getExceptions(): Promise<Exception[]> {
  await randomDelay()
  return getStore<Exception>(STORAGE_KEYS.exceptions)
}

export async function getException(id: string): Promise<Exception | undefined> {
  await randomDelay()
  return getStore<Exception>(STORAGE_KEYS.exceptions).find(e => e.id === id)
}

export async function updateException(id: string, updates: Partial<Exception>): Promise<Exception> {
  await randomDelay()
  const exceptions = getStore<Exception>(STORAGE_KEYS.exceptions)
  const idx = exceptions.findIndex(e => e.id === id)
  if (idx === -1) throw new Error('Exception not found')
  exceptions[idx] = { ...exceptions[idx], ...updates, updatedAt: new Date().toISOString() }
  setStore(STORAGE_KEYS.exceptions, exceptions)
  return exceptions[idx]
}

export async function addExceptionNote(exceptionId: string, author: string, text: string): Promise<ExceptionNote> {
  await randomDelay()
  const exceptions = getStore<Exception>(STORAGE_KEYS.exceptions)
  const idx = exceptions.findIndex(e => e.id === exceptionId)
  if (idx === -1) throw new Error('Exception not found')
  const note: ExceptionNote = { id: uid(), author, text, createdAt: new Date().toISOString() }
  exceptions[idx].notes.push(note)
  exceptions[idx].updatedAt = new Date().toISOString()
  setStore(STORAGE_KEYS.exceptions, exceptions)
  return note
}

// Work Queue
export async function getWorkQueue(): Promise<WorkQueueItem[]> {
  await randomDelay()
  return getStore<WorkQueueItem>(STORAGE_KEYS.workQueue)
}

export async function updateWorkItem(id: string, updates: Partial<WorkQueueItem>): Promise<WorkQueueItem> {
  await randomDelay()
  const items = getStore<WorkQueueItem>(STORAGE_KEYS.workQueue)
  const idx = items.findIndex(i => i.id === id)
  if (idx === -1) throw new Error('Work item not found')
  if (updates.status === 'completed') updates.completedAt = new Date().toISOString()
  items[idx] = { ...items[idx], ...updates }
  setStore(STORAGE_KEYS.workQueue, items)
  return items[idx]
}

export async function createWorkItem(data: Omit<WorkQueueItem, 'id' | 'createdAt' | 'completedAt'>): Promise<WorkQueueItem> {
  await randomDelay()
  const items = getStore<WorkQueueItem>(STORAGE_KEYS.workQueue)
  const item: WorkQueueItem = { ...data, id: uid(), createdAt: new Date().toISOString(), completedAt: null }
  items.push(item)
  setStore(STORAGE_KEYS.workQueue, items)
  return item
}

// Team
export async function getTeam(): Promise<TeamMember[]> {
  await randomDelay()
  return getStore<TeamMember>(STORAGE_KEYS.team)
}

// Dashboard Stats
export async function getDashboardStats(): Promise<DashboardStats> {
  await randomDelay()
  const accounts = getStore<UtilityAccount>(STORAGE_KEYS.accounts)
  const exceptions = getStore<Exception>(STORAGE_KEYS.exceptions)
  const workQueue = getStore<WorkQueueItem>(STORAGE_KEYS.workQueue)

  const active = accounts.filter(a => a.status === 'active')
  const synced = accounts.filter(a => a.inOpsSystem && a.inAcctSystem)

  return {
    totalAccounts: accounts.length,
    activeAccounts: active.length,
    openExceptions: exceptions.filter(e => e.status === 'open' || e.status === 'in_progress').length,
    pendingTasks: workQueue.filter(w => w.status === 'pending' || w.status === 'in_progress').length,
    syncRate: Math.round((synced.length / accounts.length) * 100),
    autopayRate: Math.round((accounts.filter(a => a.autopay).length / accounts.length) * 100),
    ebillRate: Math.round((accounts.filter(a => a.ebill).length / accounts.length) * 100),
    missingBills: exceptions.filter(e => e.type === 'missing_bill' && e.status !== 'resolved').length,
  }
}

// Reset
export async function resetData(): Promise<void> {
  await randomDelay()
  localStorage.removeItem(STORAGE_KEYS.initialized)
  Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key))
  initializeData()
}
