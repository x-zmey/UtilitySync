import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { getDashboardStats, getExceptions, getWorkQueue } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import type { DashboardStats, Exception, WorkQueueItem } from '@/lib/types'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { TrendingUp, AlertTriangle, CheckCircle2, Clock, Zap, FileText, CreditCard, RefreshCw } from 'lucide-react'

const statCards = [
  { key: 'activeAccounts' as const, label: 'Active Accounts', icon: Zap, color: 'text-primary' },
  { key: 'openExceptions' as const, label: 'Open Exceptions', icon: AlertTriangle, color: 'text-amber-500' },
  { key: 'pendingTasks' as const, label: 'Pending Tasks', icon: Clock, color: 'text-blue-500' },
  { key: 'missingBills' as const, label: 'Missing Bills', icon: FileText, color: 'text-red-500' },
]

const priorityColors: Record<string, string> = {
  critical: 'destructive',
  high: 'warning',
  medium: 'info',
  low: 'outline',
}

const COLORS = ['#0d6e6e', '#10b981', '#f59e0b', '#3b82f6']

export default function Overview() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [exceptions, setExceptions] = useState<Exception[]>([])
  const [tasks, setTasks] = useState<WorkQueueItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getDashboardStats(), getExceptions(), getWorkQueue()]).then(([s, e, w]) => {
      setStats(s)
      setExceptions(e)
      setTasks(w)
      setLoading(false)
    })
  }, [])

  if (loading || !stats) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    )
  }

  const exceptionsByType = [
    { name: 'Missing Bill', count: exceptions.filter(e => e.type === 'missing_bill').length },
    { name: 'Sync Mismatch', count: exceptions.filter(e => e.type === 'sync_mismatch').length },
    { name: 'Occupancy', count: exceptions.filter(e => e.type === 'occupancy_change').length },
    { name: 'Autopay', count: exceptions.filter(e => e.type === 'autopay_failure').length },
    { name: 'Duplicate', count: exceptions.filter(e => e.type === 'duplicate_account').length },
    { name: 'Rate', count: exceptions.filter(e => e.type === 'rate_anomaly').length },
  ]

  const syncData = [
    { name: 'Sync Rate', value: stats.syncRate },
    { name: 'Autopay', value: stats.autopayRate },
    { name: 'E-Bill', value: stats.ebillRate },
  ]

  const recentExceptions = exceptions
    .filter(e => e.status === 'open' || e.status === 'in_progress')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5)

  const upcomingTasks = tasks
    .filter(t => t.status !== 'completed')
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
    .slice(0, 5)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Operations Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your utility account management</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(card => (
          <Card key={card.key}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{card.label}</p>
                  <p className="text-3xl font-bold mt-1">{stats[card.key]}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-muted flex items-center justify-center ${card.color}`}>
                  <card.icon className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Sync Rates */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'System Sync Rate', value: stats.syncRate, icon: RefreshCw },
          { label: 'Autopay Enrollment', value: stats.autopayRate, icon: CreditCard },
          { label: 'E-Bill Adoption', value: stats.ebillRate, icon: FileText },
        ].map(item => (
          <Card key={item.label}>
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-3">
                <item.icon className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium">{item.label}</span>
              </div>
              <div className="flex items-end gap-2">
                <span className="text-2xl font-bold">{item.value}%</span>
                <TrendingUp className="w-4 h-4 text-emerald-500 mb-1" />
              </div>
              <div className="mt-3 h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${item.value}%` }} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Exceptions by Type</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={exceptionsByType}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" fontSize={12} tick={{ fill: '#64748b' }} />
                <YAxis fontSize={12} tick={{ fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0d6e6e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Portfolio Health</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={syncData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value" label={({ name, value }) => `${name}: ${value}%`}>
                  {syncData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Items */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Recent Exceptions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentExceptions.map(ex => (
                <div key={ex.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{ex.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{formatDate(ex.createdAt)}</p>
                  </div>
                  <Badge variant={priorityColors[ex.priority] as 'warning'}>{ex.priority}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-blue-500" />
              Upcoming Tasks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingTasks.map(task => (
                <div key={task.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{task.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Due: {formatDate(task.dueDate)} &middot; {task.assignedTo}</p>
                  </div>
                  <Badge variant={task.status === 'blocked' ? 'destructive' : task.status === 'in_progress' ? 'info' : 'outline'}>
                    {task.status.replace('_', ' ')}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
