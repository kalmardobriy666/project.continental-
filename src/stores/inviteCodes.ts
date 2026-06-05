import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { InviteCode } from '@/types'
import { codesApi } from '@/api/codes'

export const useInviteCodesStore = defineStore('inviteCodes', () => {
  const codes   = ref<InviteCode[]>([])
  const loading = ref(false)

  async function fetchByEvent(eventId: string) {
    loading.value = true
    try {
      const raw = await codesApi.getByEvent(eventId)
      const normalized = raw.map(normalizeCode)
      codes.value = [
        ...normalized,
        ...codes.value.filter((c) => c.eventId !== eventId),
      ]
    } finally {
      loading.value = false
    }
  }

  async function generateCodes(eventId: string, count: number, maxUses: number) {
    const raw = await codesApi.generate(eventId, count, maxUses)
    codes.value.unshift(...raw.map(normalizeCode))
  }

  async function addManualCode(eventId: string, code: string, maxUses: number) {
    const raw = await codesApi.addManual(eventId, code, maxUses)
    codes.value.unshift(normalizeCode(raw))
  }

  async function updateCode(id: string, data: { code?: string; maxUses?: number }) {
    await codesApi.update(id, data)
    const c = codes.value.find((c) => c.id === id)
    if (c) {
      if (data.code    !== undefined) c.code     = data.code.toUpperCase()
      if (data.maxUses !== undefined) c.maxUses  = data.maxUses
    }
  }

  async function deleteCode(id: string) {
    await codesApi.remove(id)
    codes.value = codes.value.filter((c) => c.id !== id)
  }

  function getCodesByEvent(eventId: string): InviteCode[] {
    return codes.value.filter((c) => c.eventId === eventId)
  }

  return { codes, loading, fetchByEvent, generateCodes, addManualCode, updateCode, deleteCode, getCodesByEvent }
})

function normalizeCode(raw: any): InviteCode {
  return {
    id:        raw.id,
    code:      raw.code,
    eventId:   raw.event_id ?? raw.eventId,
    teamId:    raw.team_id  ?? raw.teamId,
    status:    raw.status,
    maxUses:   raw.max_uses  ?? raw.maxUses  ?? 0,
    usedCount: raw.used_count ?? raw.usedCount ?? 0,
    createdAt: raw.created_at
      ? (raw.created_at instanceof Date ? raw.created_at : new Date(raw.created_at)).toISOString().split('T')[0]
      : (raw.createdAt ?? ''),
    usedAt: raw.used_at
      ? (raw.used_at instanceof Date ? raw.used_at : new Date(raw.used_at)).toISOString().split('T')[0]
      : raw.usedAt,
  }
}
