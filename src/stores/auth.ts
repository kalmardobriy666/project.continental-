import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api/auth'

export type AuthRole = 'admin' | 'captain' | null

export const useAuthStore = defineStore('auth', () => {
  const role         = ref<AuthRole>(null)
  const captainLogin = ref<string | null>(null)
  const adminLogin   = ref<string | null>(null)

  const isAuthenticated = computed(() => role.value !== null)
  const isAdmin         = computed(() => role.value === 'admin')
  const isCaptain       = computed(() => role.value === 'captain')

  function restoreSession() {
    const saved = localStorage.getItem('auth_session')
    if (!saved) return
    try {
      const { role: r, captainLogin: cl, adminLogin: al } = JSON.parse(saved)
      role.value         = r
      captainLogin.value = cl
      adminLogin.value   = al
    } catch {
      localStorage.removeItem('auth_session')
    }
  }

  function saveSession() {
    localStorage.setItem('auth_session', JSON.stringify({
      role:         role.value,
      captainLogin: captainLogin.value,
      adminLogin:   adminLogin.value,
    }))
  }

  async function loginAsAdmin(login: string, password: string): Promise<boolean> {
    const res = await authApi.adminLogin(login, password)
    if ('needsOtp' in res && res.needsOtp) return true
    role.value       = 'admin'
    adminLogin.value = login
    saveSession()
    return false
  }

  async function confirmAdminOtp(login: string, otp: string): Promise<void> {
    await authApi.verifyAdminOtp(login, otp)
    role.value       = 'admin'
    adminLogin.value = login
    saveSession()
  }

  async function loginAsCaptain(login: string, password: string): Promise<void> {
    await authApi.captainLogin(login, password)
  }

  async function confirmOtp(login: string, otp: string): Promise<void> {
    const res = await authApi.verifyOtp(login, otp)
    role.value         = 'captain'
    captainLogin.value = res.login ?? login
    saveSession()
  }

  function logout() {
    role.value         = null
    captainLogin.value = null
    adminLogin.value   = null
    authApi.logout()
    localStorage.removeItem('auth_session')
  }

  return {
    role, captainLogin, adminLogin,
    isAuthenticated, isAdmin, isCaptain,
    restoreSession, loginAsAdmin, confirmAdminOtp,
    loginAsCaptain, confirmOtp, logout,
  }
})
