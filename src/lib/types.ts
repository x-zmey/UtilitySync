export type UtilityType = 'electric' | 'gas' | 'water' | 'sewer' | 'trash' | 'internet'
export type AccountStatus = 'active' | 'pending_setup' | 'pending_closure' | 'closed' | 'suspended'
export type ExceptionType = 'missing_bill' | 'sync_mismatch' | 'occupancy_change' | 'autopay_failure' | 'duplicate_account' | 'rate_anomaly'
export type ExceptionPriority = 'critical' | 'high' | 'medium' | 'low'
export type ExceptionStatus = 'open' | 'in_progress' | 'resolved' | 'dismissed'
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'blocked'

export interface Property {
  id: string
  name: string
  address: string
  city: string
  state: string
  zip: string
  units: number
  occupied: number
  propertyManager: string
  region: string
}

export interface UtilityAccount {
  id: string
  propertyId: string
  accountNumber: string
  utilityType: UtilityType
  provider: string
  status: AccountStatus
  autopay: boolean
  ebill: boolean
  monthlyAvg: number
  lastBillDate: string | null
  lastBillAmount: number | null
  inOpsSystem: boolean
  inAcctSystem: boolean
  createdAt: string
}

export interface Bill {
  id: string
  accountId: string
  propertyId: string
  amount: number
  dueDate: string
  periodStart: string
  periodEnd: string
  status: 'pending' | 'paid' | 'overdue' | 'disputed'
  receivedDate: string
}

export interface Exception {
  id: string
  accountId: string | null
  propertyId: string
  type: ExceptionType
  priority: ExceptionPriority
  status: ExceptionStatus
  title: string
  description: string
  assignedTo: string | null
  createdAt: string
  updatedAt: string
  notes: ExceptionNote[]
}

export interface ExceptionNote {
  id: string
  author: string
  text: string
  createdAt: string
}

export interface WorkQueueItem {
  id: string
  exceptionId: string | null
  title: string
  description: string
  status: TaskStatus
  assignedTo: string
  dueDate: string
  priority: ExceptionPriority
  category: string
  createdAt: string
  completedAt: string | null
}

export interface TeamMember {
  id: string
  name: string
  email: string
  role: string
  avatar: string
}

export interface DashboardStats {
  totalAccounts: number
  activeAccounts: number
  openExceptions: number
  pendingTasks: number
  syncRate: number
  autopayRate: number
  ebillRate: number
  missingBills: number
}
