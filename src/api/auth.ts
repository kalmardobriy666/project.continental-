import { api, setToken, removeToken } from './client'

export interface LoginResult {
  token: string
  role: 'admin' | 'captain'
  login?: string
}

export interface OtpNeeded {
  needsOtp: true
  message: string
}

export const authApi = {
  async adminLogin(login: string, password: string): Promise<LoginResult | OtpNeeded> {
    const res = await api.post<LoginResult | OtpNeeded>('/auth/admin/login', { login, password })
    // В dev-режиме (без ADMIN_EMAIL) сервер сразу вернёт токен
    if ('token' in res) setToken(res.token)
    return res
  },

  async verifyAdminOtp(login: string, otp: string): Promise<LoginResult> {
    const res = await api.post<LoginResult>('/auth/admin/verify-otp', { login, otp })
    setToken(res.token)
    return res
  },

  async captainLogin(login: string, password: string): Promise<OtpNeeded> {
    return api.post<OtpNeeded>('/auth/captain/login', { login, password })
  },

  async verifyOtp(login: string, otp: string): Promise<LoginResult> {
    const res = await api.post<LoginResult>('/auth/captain/verify-otp', { login, otp })
    setToken(res.token)
    return res
  },

  async forgotPassword(loginOrEmail: string, role: 'captain' | 'admin'): Promise<{ login: string; message: string }> {
    return api.post('/auth/forgot-password', { loginOrEmail, role })
  },

  async resetPassword(login: string, otp: string, newPassword: string, role: 'captain' | 'admin'): Promise<void> {
    return api.post('/auth/reset-password', { login, otp, newPassword, role })
  },

  logout(): void {
    removeToken()
  },
}
