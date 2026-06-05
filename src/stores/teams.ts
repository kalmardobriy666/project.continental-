import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Team, TeamStatus } from '@/types'
import { teamsApi } from '@/api/teams'

export const useTeamsStore = defineStore('teams', () => {
  const teams        = ref<Team[]>([])
  const myTeams      = ref<Team[]>([])
  const loading      = ref(false)
  const searchQuery  = ref('')
  const statusFilter = ref<TeamStatus | 'all'>('all')
  const eventFilter  = ref<string>('all')

  const filteredTeams = computed(() => {
    let result = teams.value
    if (statusFilter.value !== 'all')
      result = result.filter((t) => t.status === statusFilter.value)
    if (eventFilter.value !== 'all')
      result = result.filter((t) => t.eventId === eventFilter.value)
    if (searchQuery.value.trim()) {
      const q = searchQuery.value.toLowerCase()
      result = result.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.captainName.toLowerCase().includes(q) ||
          t.email.toLowerCase().includes(q),
      )
    }
    return result
  })

  async function fetchAll(params?: { eventId?: string; status?: string; search?: string }) {
    loading.value = true
    try {
      const raw = await teamsApi.getAll(params)
      teams.value = raw.map(normalizeTeam)
    } finally {
      loading.value = false
    }
  }

  async function fetchMe() {
    loading.value = true
    try {
      const raw = await teamsApi.getMe()
      myTeams.value = Array.isArray(raw) ? raw.map(normalizeTeam) : []
      for (const t of myTeams.value) {
        const idx = teams.value.findIndex((x) => x.id === t.id)
        if (idx >= 0) teams.value[idx] = t
        else teams.value.push(t)
      }
    } catch {
      myTeams.value = []
    } finally {
      loading.value = false
    }
  }

  async function register(payload: {
    teamName: string; captainName: string; email: string
    phone: string; eventId: string; trackId: string
  }) {
    return teamsApi.register(payload)
  }

  async function updateTeamStatus(teamId: string, status: TeamStatus) {
    await teamsApi.updateStatus(teamId, status)
    const t = teams.value.find((t) => t.id === teamId)
    if (t) t.status = status
  }

  async function updateTeam(
    teamId: string,
    updates: Partial<Pick<Team, 'name' | 'captainName' | 'email' | 'phone'> & { trackId?: string; trackName?: string }>,
  ) {
    await teamsApi.update(teamId, updates as any)
    const t = teams.value.find((t) => t.id === teamId)
    if (t) Object.assign(t, updates)
    const mt = myTeams.value.find((t) => t.id === teamId)
    if (mt) Object.assign(mt, updates)
  }

  function getTeamById(id: string): Team | undefined {
    return teams.value.find((t) => t.id === id)
      ?? myTeams.value.find((t) => t.id === id)
  }

  function getTeamsByEvent(eventId: string): Team[] {
    return teams.value.filter((t) => t.eventId === eventId)
  }

  function exportCsv(eventId?: string) {
    teamsApi.exportCsv(eventId)
  }

  return {
    teams, myTeams, loading, searchQuery, statusFilter, eventFilter,
    filteredTeams,
    fetchAll, fetchMe, register,
    updateTeamStatus, updateTeam,
    getTeamById, getTeamsByEvent, exportCsv,
  }
})

function normalizeTeam(raw: any): Team {
  return {
    id:           raw.id,
    name:         raw.name,
    captainName:  raw.captain_name ?? raw.captainName,
    email:        raw.email,
    phone:        raw.phone,
    eventId:      raw.event_id ?? raw.eventId,
    eventName:    raw.event_name ?? raw.eventName ?? '',
    trackId:      raw.track_id ?? raw.trackId,
    trackName:    raw.track_name ?? raw.trackName ?? '',
    status:       raw.status,
    inviteCode:   raw.invite_code ?? raw.inviteCode,
    login:        raw.login,
    registeredAt: raw.registered_at
      ? (raw.registered_at instanceof Date ? raw.registered_at : new Date(raw.registered_at)).toISOString().split('T')[0]
      : (raw.registeredAt ?? ''),
  }
}
