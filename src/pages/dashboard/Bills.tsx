import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select-native'
import { Skeleton } from '@/components/ui/skeleton'
import { getBills, getAccounts, getProperties, updateBill } from '@/lib/api'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Bill, UtilityAccount, Property } from '@/lib/types'
import { toast } from 'sonner'
import { Search, FileText, DollarSign, Calendar } from 'lucide-react'

const statusVariants: Record<string, string> = {
  pending: 'warning',
  paid: 'success',
  overdue: 'destructive',
  disputed: 'info',
}

export default function Bills() {
  const [bills, setBills] = useState<Bill[]>([])
  const [accounts, setAccounts] = useState<UtilityAccount[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  useEffect(() => {
    Promise.all([getBills(), getAccounts(), getProperties()]).then(([b, a, p]) => {
      setBills(b)
      setAccounts(a)
      setProperties(p)
      setLoading(false)
    })
  }, [])

  const accountMap = Object.fromEntries(accounts.map(a => [a.id, a]))
  const propertyMap = Object.fromEntries(properties.map(p => [p.id, p]))

  const filtered = bills.filter(b => {
    if (statusFilter !== 'all' && b.status !== statusFilter) return false
    if (search) {
      const acct = accountMap[b.accountId]
      const prop = propertyMap[b.propertyId]
      const term = search.toLowerCase()
      return (
        (acct && acct.accountNumber.toLowerCase().includes(term)) ||
        (prop && prop.name.toLowerCase().includes(term)) ||
        (acct && acct.provider.toLowerCase().includes(term))
      )
    }
    return true
  }).sort((a, b) => new Date(b.dueDate).getTime() - new Date(a.dueDate).getTime())

  const handleMarkPaid = async (bill: Bill) => {
    try {
      const updated = await updateBill(bill.id, { status: 'paid' })
      setBills(prev => prev.map(b => b.id === updated.id ? updated : b))
      toast.success('Bill marked as paid')
    } catch {
      toast.error('Failed to update bill')
    }
  }

  const handleDispute = async (bill: Bill) => {
    try {
      const updated = await updateBill(bill.id, { status: 'disputed' })
      setBills(prev => prev.map(b => b.id === updated.id ? updated : b))
      toast.success('Bill marked as disputed')
    } catch {
      toast.error('Failed to update bill')
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[500px] rounded-xl" />
      </div>
    )
  }

  const totalPending = bills.filter(b => b.status === 'pending').reduce((sum, b) => sum + b.amount, 0)
  const totalOverdue = bills.filter(b => b.status === 'overdue').reduce((sum, b) => sum + b.amount, 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Bills</h1>
        <p className="text-muted-foreground mt-1">{bills.length} bills tracked</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Pending Amount</p>
              <p className="text-lg font-bold">{formatCurrency(totalPending)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Overdue Amount</p>
              <p className="text-lg font-bold text-red-600">{formatCurrency(totalOverdue)}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
              <FileText className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Bills</p>
              <p className="text-lg font-bold">{bills.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search bills..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="overdue">Overdue</option>
          <option value="disputed">Disputed</option>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-4 font-medium text-muted-foreground">Account</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Property</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Period</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Amount</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Due Date</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 50).map(bill => {
                  const acct = accountMap[bill.accountId]
                  const prop = propertyMap[bill.propertyId]
                  return (
                    <tr key={bill.id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="p-4">
                        <p className="font-medium">{acct?.accountNumber ?? '—'}</p>
                        <p className="text-xs text-muted-foreground capitalize">{acct?.utilityType}</p>
                      </td>
                      <td className="p-4 text-muted-foreground">{prop?.name ?? '—'}</td>
                      <td className="p-4 text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span className="text-xs">{formatDate(bill.periodStart)} - {formatDate(bill.periodEnd)}</span>
                        </div>
                      </td>
                      <td className="p-4 text-right font-medium">{formatCurrency(bill.amount)}</td>
                      <td className="p-4 text-muted-foreground">{formatDate(bill.dueDate)}</td>
                      <td className="p-4">
                        <Badge variant={statusVariants[bill.status] as 'success'}>{bill.status}</Badge>
                      </td>
                      <td className="p-4">
                        {bill.status === 'pending' || bill.status === 'overdue' ? (
                          <div className="flex gap-1">
                            <Button variant="ghost" size="sm" className="text-xs" onClick={() => handleMarkPaid(bill)}>Pay</Button>
                            <Button variant="ghost" size="sm" className="text-xs" onClick={() => handleDispute(bill)}>Dispute</Button>
                          </div>
                        ) : null}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div className="p-12 text-center text-muted-foreground">No bills match your filters</div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
