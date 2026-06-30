import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select-native'
import { Skeleton } from '@/components/ui/skeleton'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { getAccounts, getProperties, updateAccount } from '@/lib/api'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { UtilityAccount, Property, UtilityType, AccountStatus } from '@/lib/types'
import { toast } from 'sonner'
import { Search, Filter, CheckCircle2, XCircle, Building2, Zap, Droplets, Flame, Wifi, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'

const typeIcons: Record<UtilityType, typeof Zap> = {
  electric: Zap,
  gas: Flame,
  water: Droplets,
  sewer: Droplets,
  trash: Trash2,
  internet: Wifi,
}

const statusVariants: Record<AccountStatus, string> = {
  active: 'success',
  pending_setup: 'warning',
  pending_closure: 'warning',
  closed: 'outline',
  suspended: 'destructive',
}

export default function Accounts() {
  const [accounts, setAccounts] = useState<UtilityAccount[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [selectedAccount, setSelectedAccount] = useState<UtilityAccount | null>(null)

  useEffect(() => {
    Promise.all([getAccounts(), getProperties()]).then(([a, p]) => {
      setAccounts(a)
      setProperties(p)
      setLoading(false)
    })
  }, [])

  const propertyMap = Object.fromEntries(properties.map(p => [p.id, p]))

  const filtered = accounts.filter(a => {
    if (typeFilter !== 'all' && a.utilityType !== typeFilter) return false
    if (statusFilter !== 'all' && a.status !== statusFilter) return false
    if (search) {
      const prop = propertyMap[a.propertyId]
      const term = search.toLowerCase()
      return (
        a.accountNumber.toLowerCase().includes(term) ||
        a.provider.toLowerCase().includes(term) ||
        (prop && prop.name.toLowerCase().includes(term))
      )
    }
    return true
  })

  const toggleAutopay = async (account: UtilityAccount) => {
    try {
      const updated = await updateAccount(account.id, { autopay: !account.autopay })
      setAccounts(prev => prev.map(a => a.id === updated.id ? updated : a))
      toast.success(`Autopay ${updated.autopay ? 'enabled' : 'disabled'} for ${account.accountNumber}`)
    } catch {
      toast.error('Failed to update autopay')
    }
  }

  const toggleEbill = async (account: UtilityAccount) => {
    try {
      const updated = await updateAccount(account.id, { ebill: !account.ebill })
      setAccounts(prev => prev.map(a => a.id === updated.id ? updated : a))
      toast.success(`E-Bill ${updated.ebill ? 'enabled' : 'disabled'} for ${account.accountNumber}`)
    } catch {
      toast.error('Failed to update e-bill')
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Utility Accounts</h1>
        <p className="text-muted-foreground mt-1">{accounts.length} accounts across {properties.length} properties</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search accounts..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <div className="flex gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <Select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
              <option value="all">All Types</option>
              <option value="electric">Electric</option>
              <option value="gas">Gas</option>
              <option value="water">Water</option>
              <option value="sewer">Sewer</option>
              <option value="trash">Trash</option>
              <option value="internet">Internet</option>
            </Select>
          </div>
          <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="pending_setup">Pending Setup</option>
            <option value="pending_closure">Pending Closure</option>
            <option value="suspended">Suspended</option>
            <option value="closed">Closed</option>
          </Select>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="text-left p-4 font-medium text-muted-foreground">Account</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Property</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Provider</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Sync</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Last Bill</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Autopay</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 50).map(acct => {
                  const Icon = typeIcons[acct.utilityType]
                  const prop = propertyMap[acct.propertyId]
                  return (
                    <tr key={acct.id} className="border-b hover:bg-muted/30 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Icon className="w-4 h-4 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{acct.accountNumber}</p>
                            <p className="text-xs text-muted-foreground capitalize">{acct.utilityType}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
                          <span className="truncate max-w-[150px]">{prop?.name ?? '—'}</span>
                        </div>
                      </td>
                      <td className="p-4 text-muted-foreground">{acct.provider}</td>
                      <td className="p-4">
                        <Badge variant={statusVariants[acct.status] as 'success'}>{acct.status.replace('_', ' ')}</Badge>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-1">
                          {acct.inOpsSystem ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-red-400" />}
                          {acct.inAcctSystem ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-red-400" />}
                        </div>
                      </td>
                      <td className="p-4 text-muted-foreground">
                        {acct.lastBillAmount != null ? (
                          <div>
                            <p>{formatCurrency(acct.lastBillAmount)}</p>
                            <p className="text-xs">{acct.lastBillDate ? formatDate(acct.lastBillDate) : '—'}</p>
                          </div>
                        ) : '—'}
                      </td>
                      <td className="p-4">
                        <button onClick={() => toggleAutopay(acct)} className="cursor-pointer">
                          {acct.autopay ? <ToggleRight className="w-6 h-6 text-primary" /> : <ToggleLeft className="w-6 h-6 text-muted-foreground" />}
                        </button>
                      </td>
                      <td className="p-4">
                        <Button variant="ghost" size="sm" onClick={() => setSelectedAccount(acct)}>View</Button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {filtered.length === 0 && (
            <div className="p-12 text-center text-muted-foreground">No accounts match your filters</div>
          )}
        </CardContent>
      </Card>

      {/* Account Detail Dialog */}
      <Dialog open={!!selectedAccount} onOpenChange={() => setSelectedAccount(null)}>
        <DialogContent className="max-w-lg">
          {selectedAccount && (
            <>
              <DialogHeader>
                <DialogTitle>Account {selectedAccount.accountNumber}</DialogTitle>
                <DialogDescription>{selectedAccount.provider} &middot; {selectedAccount.utilityType}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Property</p>
                    <p className="font-medium">{propertyMap[selectedAccount.propertyId]?.name}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Status</p>
                    <Badge variant={statusVariants[selectedAccount.status] as 'success'}>{selectedAccount.status.replace('_', ' ')}</Badge>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Monthly Average</p>
                    <p className="font-medium">{formatCurrency(selectedAccount.monthlyAvg)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Last Bill</p>
                    <p className="font-medium">{selectedAccount.lastBillAmount != null ? formatCurrency(selectedAccount.lastBillAmount) : '—'}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">In Ops System</p>
                    <p className="font-medium flex items-center gap-1">{selectedAccount.inOpsSystem ? <><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Yes</> : <><XCircle className="w-4 h-4 text-red-400" /> No</>}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">In Acct System</p>
                    <p className="font-medium flex items-center gap-1">{selectedAccount.inAcctSystem ? <><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Yes</> : <><XCircle className="w-4 h-4 text-red-400" /> No</>}</p>
                  </div>
                </div>
                <div className="flex gap-3 pt-4 border-t">
                  <Button size="sm" variant={selectedAccount.autopay ? 'default' : 'outline'} onClick={() => { toggleAutopay(selectedAccount); setSelectedAccount({ ...selectedAccount, autopay: !selectedAccount.autopay }) }}>
                    {selectedAccount.autopay ? 'Disable Autopay' : 'Enable Autopay'}
                  </Button>
                  <Button size="sm" variant={selectedAccount.ebill ? 'default' : 'outline'} onClick={() => { toggleEbill(selectedAccount); setSelectedAccount({ ...selectedAccount, ebill: !selectedAccount.ebill }) }}>
                    {selectedAccount.ebill ? 'Disable E-Bill' : 'Enable E-Bill'}
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
