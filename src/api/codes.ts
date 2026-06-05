import { api } from './client'
import type { InviteCode } from '@/types'

export const codesApi = {
  getByEvent(eventId: string): Promise<InviteCode[]> {
    return api.get(`/codes/event/${eventId}`)
  },
  generate(eventId: string, count: number, maxUses: number): Promise<InviteCode[]> {
    return api.post('/codes/generate', { eventId, count, maxUses })
  },
  addManual(eventId: string, code: string, maxUses: number): Promise<InviteCode> {
    return api.post('/codes/manual', { eventId, code, maxUses })
  },
  update(id: string, data: { code?: string; maxUses?: number }): Promise<void> {
    return api.patch(`/codes/${id}`, data)
  },
  remove(id: string): Promise<void> {
    return api.delete(`/codes/${id}`)
  },
}
