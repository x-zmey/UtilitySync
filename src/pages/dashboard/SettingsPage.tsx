import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuthStore } from '@/store/auth'
import { resetData } from '@/lib/api'
import { toast } from 'sonner'
import { User, Bell, Database, Shield } from 'lucide-react'

export default function SettingsPage() {
  const user = useAuthStore(s => s.user)
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [resetting, setResetting] = useState(false)

  const handleSaveProfile = () => {
    toast.success('Profile updated successfully')
  }

  const handleResetData = async () => {
    setResetting(true)
    await resetData()
    setResetting(false)
    toast.success('Demo data has been reset. Refresh to see changes.')
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and application preferences</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><User className="w-5 h-5" /> Profile</CardTitle>
          <CardDescription>Update your personal information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Full Name</label>
              <Input value={name} onChange={e => setName(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Email</label>
              <Input value={email} onChange={e => setEmail(e.target.value)} type="email" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Role</label>
            <Input value={user?.role ?? ''} disabled className="bg-muted" />
          </div>
          <Button onClick={handleSaveProfile}>Save Changes</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Bell className="w-5 h-5" /> Notifications</CardTitle>
          <CardDescription>Configure how you receive alerts</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { label: 'Critical exceptions', desc: 'Get notified immediately for critical priority exceptions', checked: true },
              { label: 'Missing bill alerts', desc: 'Alert when a bill hasn\'t been received past threshold', checked: true },
              { label: 'Task assignments', desc: 'Notify when a work queue item is assigned to you', checked: true },
              { label: 'Daily digest', desc: 'Receive a daily summary of all open exceptions and tasks', checked: false },
            ].map((item) => (
              <label key={item.label} className="flex items-start gap-3 cursor-pointer">
                <input type="checkbox" defaultChecked={item.checked} className="mt-1 accent-primary" />
                <div>
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Shield className="w-5 h-5" /> Security</CardTitle>
          <CardDescription>Manage your security settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Current Password</label>
            <Input type="password" placeholder="Enter current password" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">New Password</label>
              <Input type="password" placeholder="Enter new password" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Confirm Password</label>
              <Input type="password" placeholder="Confirm new password" />
            </div>
          </div>
          <Button variant="outline" onClick={() => toast.success('Password updated')}>Update Password</Button>
        </CardContent>
      </Card>

      <Card className="border-destructive/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Database className="w-5 h-5 text-destructive" /> Demo Data</CardTitle>
          <CardDescription>Reset all demo data to initial seed values</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            This will regenerate all accounts, bills, exceptions, and work queue items. Any changes you've made will be lost.
          </p>
          <Button variant="destructive" onClick={handleResetData} disabled={resetting}>
            {resetting ? 'Resetting...' : 'Reset Demo Data'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
