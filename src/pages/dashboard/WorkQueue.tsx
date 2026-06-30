import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select-native'
import { Skeleton } from '@/components/ui/skeleton'
import { getWorkQueue, updateWorkItem, getTeam } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import type { WorkQueueItem, TeamMember, TaskStatus } from '@/lib/types'
import { toast } from 'sonner'
import { Search, CheckCircle2, Clock, Circle, AlertOctagon, User, CalendarDays } from 'lucide-react'

const statusConfig: Record<TaskStatus, { icon: typeof Circle; variant: string; color: string }> = {
  pending: { icon: Circle, variant: 'outline', color: 'text-muted-foreground' },
  in_progress: { icon: Clock, variant: 'info', color: 'text-blue-500' },
  completed: { icon: CheckCircle2, variant: 'success', color: 'text-emerald-500' },
  blocked: { icon: AlertOctagon, variant: 'destructive', color: 'text-red-500' },
}

const priorityVariants: Record<string, string> = {
  critical: 'destructive',
  high: 'warning',
  medium: 'info',
  low: 'outline',
}

export default function WorkQueue() {
  const [items, setItems] = useState<WorkQueueItem[]>([])
  const [team, setTeam] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('active')
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all')

  useEffect(() => {
    Promise.all([getWorkQueue(), getTeam()]).then(([w, t]) => {
      setItems(w)
      setTeam(t)
      setLoading(false)
    })
  }, [])

  const filtered = items.filter(item => {
    if (statusFilter === 'active' && (item.status === 'completed')) return false
    if (statusFilter !== 'active' && statusFilter !== 'all' && item.status !== statusFilter) return false
    if (assigneeFilter !== 'all' && item.assignedTo !== assigneeFilter) return false
    if (search) {
      const term = search.toLowerCase()
      return item.title.toLowerCase().includes(term) || item.description.toLowerCase().includes(term)
    }
    return true
  }).sort((a, b) => {
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 }
    return priorityOrder[a.priority] - priorityOrder[b.priority] || new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
  })

  const handleStatusChange = async (item: WorkQueueItem, newStatus: TaskStatus) => {
    try {
      const updated = await updateWorkItem(item.id, { status: newStatus })
      setItems(prev => prev.map(i => i.id === updated.id ? updated : i))
      toast.success(`Task ${newStatus === 'completed' ? 'completed' : 'updated'}`)
    } catch {
      toast.error('Failed to update task')
    }
  }

  const handleReassign = async (item: WorkQueueItem, assignee: string) => {
    try {
      const updated = await updateWorkItem(item.id, { assignedTo: assignee })
      setItems(prev => prev.map(i => i.id === updated.id ? updated : i))
      toast.success(`Reassigned to ${assignee}`)
    } catch {
      toast.error('Failed to reassign')
    }
  }

  const isOverdue = (dueDate: string) => new Date(dueDate) < new Date()

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}
      </div>
    )
  }

  const pendingCount = items.filter(i => i.status === 'pending').length
  const inProgressCount = items.filter(i => i.status === 'in_progress').length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Work Queue</h1>
        <p className="text-muted-foreground mt-1">{pendingCount} pending, {inProgressCount} in progress</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search tasks..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="active">Active Tasks</option>
          <option value="all">All Tasks</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="blocked">Blocked</option>
        </Select>
        <Select value={assigneeFilter} onChange={e => setAssigneeFilter(e.target.value)}>
          <option value="all">All Assignees</option>
          {team.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
        </Select>
      </div>

      <div className="space-y-3">
        {filtered.map(item => {
          const config = statusConfig[item.status]
          const StatusIcon = config.icon
          const overdue = item.status !== 'completed' && isOverdue(item.dueDate)

          return (
            <Card key={item.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <button
                      onClick={() => handleStatusChange(item, item.status === 'completed' ? 'pending' : item.status === 'pending' ? 'in_progress' : 'completed')}
                      className={`mt-0.5 cursor-pointer ${config.color}`}
                    >
                      <StatusIcon className="w-5 h-5" />
                    </button>
                    <div className="min-w-0">
                      <p className={`font-medium ${item.status === 'completed' ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                        {item.title}
                      </p>
                      <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">{item.description}</p>
                      <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          <Select
                            value={item.assignedTo}
                            onChange={e => handleReassign(item, e.target.value)}
                            className="h-6 text-xs border-0 bg-transparent p-0 pr-5 w-auto"
                          >
                            {team.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                          </Select>
                        </span>
                        <span className={`flex items-center gap-1 ${overdue ? 'text-red-500 font-medium' : ''}`}>
                          <CalendarDays className="w-3 h-3" />
                          {overdue ? 'Overdue: ' : 'Due: '}{formatDate(item.dueDate)}
                        </span>
                        <Badge variant="outline" className="text-xs">{item.category}</Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant={priorityVariants[item.priority] as 'warning'}>{item.priority}</Badge>
                    <div className="flex gap-1">
                      {item.status !== 'completed' && (
                        <Button size="sm" variant="ghost" onClick={() => handleStatusChange(item, 'completed')} className="text-xs">
                          Complete
                        </Button>
                      )}
                      {item.status === 'pending' && (
                        <Button size="sm" variant="ghost" onClick={() => handleStatusChange(item, 'in_progress')} className="text-xs">
                          Start
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">No tasks match your filters</div>
        )}
      </div>
    </div>
  )
}
