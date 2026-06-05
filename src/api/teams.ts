import { api } from './client'
import type { Team, TeamMember } from '@/types'

export interface RegisterPayload {
  teamName: string
  captainName: string
  email: string
  phone: string
  eventId: string
  trackId: string
  inviteCode: string
}

export interface RegisterResult {
  id: string
  login: string
  password: string
  inviteCode: string
}

export const teamsApi = {
  getAll(params?: { eventId?: string; status?: string; search?: string }): Promise<Team[]> {
    const q = new URLSearchParams()
    if (params?.eventId) q.set('eventId', params.eventId)
    if (params?.status)  q.set('status',  params.status)
    if (params?.search)  q.set('search',  params.search)
    const qs = q.toString()
    return api.get(`/teams${qs ? '?' + qs : ''}`)
  },

  getMe(): Promise<Team[]> {
    return api.get('/teams/me')
  },

  updateMyProfile(data: { captainName?: string; phone?: string }): Promise<void> {
    return api.patch('/teams/me', data)
  },

  changeMyPassword(oldPassword: string, newPassword: string): Promise<void> {
    return api.post('/teams/me/change-password', { oldPassword, newPassword })
  },

  join(data: { eventId: string; trackId: string; inviteCode: string }): Promise<{ id: string }> {
    return api.post('/teams/join', data)
  },

  sendEmailOtp(email: string): Promise<void> {
    return api.post('/teams/email-otp/send', { email })
  },

  verifyEmailOtp(email: string, code: string): Promise<void> {
    return api.post('/teams/email-otp/verify', { email, code })
  },

  register(data: RegisterPayload): Promise<RegisterResult> {
    return api.post('/teams/register', data)
  },

  update(id: string, data: Partial<Pick<Team, 'name' | 'captainName' | 'email' | 'phone'> & { trackId: string }>): Promise<void> {
    // Маппинг camelCase → snake_case для сервера
    const body: Record<string, string> = {}
    if (data.name)        body.name        = data.name
    if (data.captainName) body.captainName = data.captainName
    if (data.email)       body.email       = data.email
    if (data.phone)       body.phone       = data.phone
    if (data.trackId)     body.trackId     = data.trackId
    return api.patch(`/teams/${id}`, body)
  },

  updateStatus(id: string, status: 'pending' | 'confirmed' | 'rejected'): Promise<void> {
    return api.patch(`/teams/${id}/status`, { status })
  },

  remove(id: string): Promise<void> {
    return api.delete(`/teams/${id}`)
  },

  exportCsv(eventId?: string): void {
    const qs = eventId ? `?eventId=${eventId}` : ''
    api.download(`/teams/export${qs}`, 'teams.csv')
  },

  getMembers(teamId: string): Promise<TeamMember[]> {
    return api.get<any[]>(`/teams/${teamId}/members`).then(rows =>
      rows.map(r => ({
        id:        r.id,
        teamId:    r.team_id,
        fullName:  r.full_name,
        createdAt: r.created_at?.split('T')[0] ?? r.created_at,
      }))
    )
  },

  addMember(teamId: string, fullName: string): Promise<TeamMember> {
    return api.post<any>(`/teams/${teamId}/members`, { fullName }).then(r => ({
      id:        r.id,
      teamId:    r.team_id,
      fullName:  r.full_name,
      createdAt: r.created_at?.split('T')[0] ?? r.created_at,
    }))
  },

  removeMember(teamId: string, memberId: string): Promise<void> {
    return api.delete(`/teams/${teamId}/members/${memberId}`)
  },
}
