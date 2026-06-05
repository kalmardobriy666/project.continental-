import { api } from './client'

export interface AdminUser {
  id:        string
  login:     string
  name:      string
  email:     string
  createdAt: string
}

export interface CreateAdminResult extends AdminUser {
  password: string
}

function normalize(raw: any): AdminUser {
  return {
    id:        raw.id,
    login:     raw.login,
    name:      raw.name,
    email:     raw.email,
    createdAt: raw.created_at
      ? (raw.created_at instanceof Date ? raw.created_at : new Date(raw.created_at)).toISOString().split('T')[0]
      : (raw.createdAt ?? ''),
  }
}

export const adminsApi = {
  getAll(): Promise<AdminUser[]> {
    return api.get<any[]>('/admins').then(rows => rows.map(normalize))
  },

  create(data: { name: string; login: string; email: string }): Promise<CreateAdminResult> {
    return api.post<any>('/admins', data).then(raw => ({
      ...normalize(raw),
      password: raw.password,
    }))
  },

  changeMyPassword(oldPassword: string, newPassword: string): Promise<void> {
    return api.post('/admins/me/change-password', { oldPassword, newPassword })
  },

  remove(id: string): Promise<void> {
    return api.delete(`/admins/${id}`)
  },
}
