import { useEffect, useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select-native'
import { Skeleton } from '@/components/ui/skeleton'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { getExceptions, getProperties, updateException, addExceptionNote, getTeam } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import type { Exception, Property, TeamMember, ExceptionStatus } from '@/lib/types'
import { toast } from 'sonner'
import { Search, AlertTriangle, Clock, CheckCircle2, XCircle, MessageSquare, User } from 'lucide-react'

const priorityVariants: Record<string, string> = {
  critical: 'destructive',
  high: 'warning',
  medium: 'info',
  low: 'outline',
}

const statusVariants: Record<string, string> = {
  open: 'warning',
  in_progress: 'info',
  resolved: 'success',
  dismissed: 'outline',
}

const statusIcons: Record<string, typeof AlertTriangle> = {
  open: AlertTriangle,
  in_progress: Clock,
  resolved: CheckCircle2,
  dismissed: XCircle,
}

export default function Exceptions() {
  const [exceptions, setExceptions] = useState<Exception[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [team, setTeam] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [selected, setSelected] = useState<Exception | null>(null)
  const [noteText, setNoteText] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    Promise.all([getExceptions(), getProperties(), getTeam()]).then(([e, p, t]) => {
      setExceptions(e)
      setProperties(p)
      setTeam(t)
      setLoading(false)
    })
  }, [])

  const propertyMap = Object.fromEntries(properties.map(p => [p.id, p]))

  const filtered = exceptions.filter(e => {
    if (statusFilter !== 'all' && e.status !== statusFilter) return false
    if (typeFilter !== 'all' && e.type !== typeFilter) return false
    if (search) {
      const term = search.toLowerCase()
      return e.title.toLowerCase().includes(term) || e.description.toLowerCase().includes(term)
    }
    return true
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const handleStatusChange = async (exception: Exception, newStatus: ExceptionStatus) => {
    try {
      setSubmitting(true)
      const updated = await updateException(exception.id, { status: newStatus })
      setExceptions(prev => prev.map(e => e.id === updated.id ? updated : e))
      setSelected(updated)
      toast.success(`Exception marked as ${newStatus.replace('_', ' ')}`)
    } catch {
      toast.error('Failed to update status')
    } finally {
      setSubmitting(false)
    }
  }

  const handleAssign = async (exception: Exception, assignee: string) => {
    try {
      const updated = await updateException(exception.id, { assignedTo: assignee })
      setExceptions(prev => prev.map(e => e.id === updated.id ? updated : e))
      setSelected(updated)
      toast.success(`Assigned to ${assignee}`)
    } catch {
      toast.error('Failed to assign')
    }
  }

  const handleAddNote = async () => {
    if (!selected || !noteText.trim()) return
    try {
      setSubmitting(true)
      await addExceptionNote(selected.id, 'Sarah Chen', noteText.trim())
      const refreshed = await getExceptions()
      setExceptions(refreshed)
      const updated = refreshed.find(e => e.id === selected.id)
      if (updated) setSelected(updated)
      setNoteText('')
      toast.success('Note added')
    } catch {
      toast.error('Failed to add note')
    } finally {
      setSubmitting(false)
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

  const openCount = exceptions.filter(e => e.status === 'open').length
  const inProgressCount = exceptions.filter(e => e.status === 'in_progress').length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Exceptions</h1>
        <p className="text-muted-foreground mt-1">{openCount} open, {inProgressCount} in progress</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search exceptions..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="dismissed">Dismissed</option>
        </Select>
        <Select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
          <option value="all">All Types</option>
          <option value="missing_bill">Missing Bill</option>
          <option value="sync_mismatch">Sync Mismatch</option>
          <option value="occupancy_change">Occupancy Change</option>
          <option value="autopay_failure">Autopay Failure</option>
          <option value="duplicate_account">Duplicate Account</option>
          <option value="rate_anomaly">Rate Anomaly</option>
        </Select>
      </div>

      <div className="space-y-3">
        {filtered.map(ex => {
          const StatusIcon = statusIcons[ex.status]
          const prop = propertyMap[ex.propertyId]
          return (
            <Card key={ex.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelected(ex)}>
              <CardContent className="p-4 sm:p-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                      <StatusIcon className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-foreground">{ex.title}</p>
                      <p className="text-sm text-muted-foreground mt-0.5 truncate">{prop?.name} &middot; {formatDate(ex.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant={priorityVariants[ex.priority] as 'warning'}>{ex.priority}</Badge>
                    <Badge variant={statusVariants[ex.status] as 'info'}>{ex.status.replace('_', ' ')}</Badge>
                    {ex.assignedTo && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <User className="w-3 h-3" /> {ex.assignedTo.split(' ')[0]}
                      </span>
                    )}
                    {ex.notes.length > 0 && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" /> {ex.notes.length}
                      </span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">No exceptions match your filters</div>
        )}
      </div>

      {/* Exception Detail */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-xl max-h-[80vh] overflow-y-auto">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.title}</DialogTitle>
                <DialogDescription>{propertyMap[selected.propertyId]?.name} &middot; Created {formatDate(selected.createdAt)}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <p className="text-sm text-muted-foreground">{selected.description}</p>

                <div className="flex flex-wrap gap-2">
                  <Badge variant={priorityVariants[selected.priority] as 'warning'}>{selected.priority}</Badge>
                  <Badge variant={statusVariants[selected.status] as 'info'}>{selected.status.replace('_', ' ')}</Badge>
                  <Badge variant="outline">{selected.type.replace('_', ' ')}</Badge>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground mb-1">Assigned To</p>
                    <Select value={selected.assignedTo ?? ''} onChange={e => handleAssign(selected, e.target.value)}>
                      <option value="">Unassigned</option>
                      {team.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                    </Select>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Status</p>
                    <div className="flex gap-1 flex-wrap">
                      {(['open', 'in_progress', 'resolved', 'dismissed'] as ExceptionStatus[]).map(s => (
                        <Button
                          key={s}
                          size="sm"
                          variant={selected.status === s ? 'default' : 'outline'}
                          onClick={() => handleStatusChange(selected, s)}
                          disabled={submitting}
                          className="text-xs"
                        >
                          {s.replace('_', ' ')}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Notes */}
                <div className="border-t pt-4">
                  <p className="font-medium mb-3">Notes ({selected.notes.length})</p>
                  <div className="space-y-3">
                    {selected.notes.map(note => (
                      <div key={note.id} className="bg-muted/50 rounded-lg p-3">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-medium">{note.author}</span>
                          <span className="text-xs text-muted-foreground">{formatDate(note.createdAt)}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{note.text}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Input
                      placeholder="Add a note..."
                      value={noteText}
                      onChange={e => setNoteText(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleAddNote()}
                    />
                    <Button onClick={handleAddNote} disabled={!noteText.trim() || submitting} size="sm">
                      Add
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
