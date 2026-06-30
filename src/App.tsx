import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'sonner'
import { useAuthStore } from '@/store/auth'
import Landing from '@/pages/Landing'
import Login from '@/pages/Login'
import NotFound from '@/pages/NotFound'
import DashboardLayout from '@/components/dashboard/DashboardLayout'
import Overview from '@/pages/dashboard/Overview'
import Accounts from '@/pages/dashboard/Accounts'
import Exceptions from '@/pages/dashboard/Exceptions'
import WorkQueue from '@/pages/dashboard/WorkQueue'
import Bills from '@/pages/dashboard/Bills'
import SettingsPage from '@/pages/dashboard/SettingsPage'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated)
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors closeButton />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<Overview />} />
          <Route path="accounts" element={<Accounts />} />
          <Route path="exceptions" element={<Exceptions />} />
          <Route path="work-queue" element={<WorkQueue />} />
          <Route path="bills" element={<Bills />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}
