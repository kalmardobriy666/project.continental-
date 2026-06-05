<script setup lang="ts">
import { computed, onMounted, shallowRef } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import AdminTeamsTable from '@/components/admin/AdminTeamsTable.vue'
import { useTeamsStore } from '@/stores/teams'
import { useEventsStore } from '@/stores/events'

const teamsStore  = useTeamsStore()
const eventsStore = useEventsStore()

onMounted(async () => {
  await Promise.all([
    teamsStore.fetchAll(),
    eventsStore.fetchEvents(),
  ])
})

const selectedEventId = shallowRef<string>('all')

const filteredTeams = computed(() => {
  if (selectedEventId.value === 'all') return teamsStore.teams
  return teamsStore.teams.filter(t => t.eventId === selectedEventId.value)
})

function handleConfirm(teamId: string) { teamsStore.updateTeamStatus(teamId, 'confirmed') }
function handleReject(teamId: string)  { teamsStore.updateTeamStatus(teamId, 'rejected')  }

function handleExport() {
  const header = ['ID', 'Название', 'Трек', 'Статус', 'Email', 'Дата регистрации'].join(',')
  const rows = filteredTeams.value.map(t =>
    [t.id, `"${t.name}"`, `"${t.trackName ?? ''}"`, t.status, t.email, t.registeredAt ?? ''].join(',')
  )
  const csv  = [header, ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  const label = selectedEventId.value === 'all'
    ? 'all'
    : (eventsStore.events.find(e => e.id === selectedEventId.value)?.name ?? 'event')
        .replace(/\s+/g, '-').toLowerCase()
  a.href = url
  a.download = `teams-${label}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <AdminLayout>
    <main class="flex-1 overflow-y-auto p-5 lg:p-8">

      <!-- Шапка -->
      <div class="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h2 class="font-heading text-xl lg:text-2xl font-bold mb-1" style="color: hsl(var(--foreground));">
            Команды
          </h2>
          <p class="font-body text-sm" style="color: hsl(var(--muted));">
            Управление заявками и командами участников
          </p>
        </div>

        <div class="flex items-center gap-3">
          <label for="event-filter" class="font-body text-sm font-medium" style="color: hsl(var(--muted));">
            Событие:
          </label>
          <select id="event-filter" v-model="selectedEventId" class="input-field font-body text-sm">
            <option value="all">Все события</option>
            <option v-for="event in eventsStore.events" :key="event.id" :value="event.id">
              {{ event.name }}
            </option>
          </select>
        </div>
      </div>

      <div class="flex items-center gap-2 mb-4">
        <span class="font-body text-sm" style="color: hsl(var(--muted));">Найдено команд:</span>
        <span class="mono-tag font-mono text-sm" style="color: hsl(var(--primary));">
          {{ filteredTeams.length }}
        </span>
      </div>

      <AdminTeamsTable
        :teams="filteredTeams"
        @confirm="handleConfirm"
        @reject="handleReject"
        @export="handleExport"
      />

      <div
        v-if="filteredTeams.length === 0"
        class="card-glass rounded-xl p-12 flex flex-col items-center justify-center text-center mt-4"
      >
        <p class="font-heading text-lg font-semibold mb-2" style="color: hsl(var(--foreground));">
          Команд не найдено
        </p>
        <p class="font-body text-sm" style="color: hsl(var(--muted));">
          {{ selectedEventId === 'all' ? 'Ни одна команда ещё не подала заявку' : 'Для выбранного события пока нет команд' }}
        </p>
      </div>

    </main>
  </AdminLayout>
</template>
