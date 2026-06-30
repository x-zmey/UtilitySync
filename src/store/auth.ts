import { create } from 'zustand'

interface AuthState {
  isAuthenticated: boolean
  user: { name: string; email: string; role: string } | null
  login: (email: string, password: string) => boolean
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: localStorage.getItem('us_auth') === 'true',
  user: localStorage.getItem('us_auth') === 'true'
    ? { name: 'Sarah Chen', email: 'sarah.chen@utilsync.com', role: 'Operations Manager' }
    : null,
  login: (email: string, _password: string) => {
    if (email && _password) {
      const user = { name: 'Sarah Chen', email: 'sarah.chen@utilsync.com', role: 'Operations Manager' }
      localStorage.setItem('us_auth', 'true')
      set({ isAuthenticated: true, user })
      return true
    }
    return false
  },
  logout: () => {
    localStorage.removeItem('us_auth')
    set({ isAuthenticated: false, user: null })
  },
}))
