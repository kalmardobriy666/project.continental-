<script setup lang="ts">
import { shallowRef, computed } from 'vue'
import { Search, Download } from 'lucide-vue-next'
import type { Team, TeamStatus } from '@/types'
import { formatDate } from '@/types'
import StatusBadge from '@/components/common/StatusBadge.vue'

const props = defineProps<{
  teams: Team[]
}>()

const emit = defineEmits<{
  confirm: [teamId: string]
  reject: [teamId: string]
  export: []
}>()

const searchQuery = shallowRef('')

const filteredTeams = computed<Team[]>(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return props.teams
  return props.teams.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.captainName.toLowerCase().includes(q) ||
      t.email.toLowerCase().includes(q),
  )
})

function isPending(status: TeamStatus): boolean {
  return status === 'pending'
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <!-- Top bar -->
    <div class="flex items-center gap-3 flex-wrap">
      <!-- Search -->
      <div class="relative flex-1 min-w-48">
        <Search
          :size="16"
          class="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          style="color: hsl(var(--muted))"
        />
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Поиск по команде, капитану, email..."
          class="input-field w-full pl-9"
        />
      </div>

      <!-- Export -->
      <button class="btn-ghost flex items-center gap-2 shrink-0" @click="emit('export')">
        <Download :size="16" />
        <span>Экспорт CSV</span>
      </button>
    </div>

    <!-- Table wrapper -->
    <div class="overflow-x-auto rounded-xl border" style="border-color: hsl(var(--border))">
      <table class="data-table w-full">
        <thead>
          <tr>
            <th>Команда</th>
            <th>Капитан</th>
            <th>Трек</th>
            <th>Email</th>
            <th>Дата</th>
            <th>Статус</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="filteredTeams.length === 0">
            <td
              colspan="7"
              class="text-center py-10 font-body"
              style="color: hsl(var(--muted))"
            >
              Команды не найдены
            </td>
          </tr>
          <tr v-for="team in filteredTeams" :key="team.id">
            <!-- Команда -->
            <td>
              <span class="font-semibold" style="color: hsl(var(--foreground))">
                {{ team.name }}
              </span>
            </td>

            <!-- Капитан -->
            <td class="font-body" style="color: hsl(var(--foreground))">
              {{ team.captainName }}
            </td>

            <!-- Трек -->
            <td class="font-body" style="color: hsl(var(--muted))">
              {{ team.trackName }}
            </td>

            <!-- Email -->
            <td>
              <span class="font-mono text-xs" style="color: hsl(var(--muted))">
                {{ team.email }}
              </span>
            </td>

            <!-- Дата -->
            <td class="font-mono text-xs whitespace-nowrap" style="color: hsl(var(--muted))">
              {{ formatDate(team.registeredAt) }}
            </td>

            <!-- Статус -->
            <td>
              <StatusBadge :status="team.status" size="sm" />
            </td>

            <!-- Действия -->
            <td>
              <div v-if="isPending(team.status)" class="flex items-center gap-2">
                <button
                  class="action-btn action-btn--success"
                  @click="emit('confirm', team.id)"
                >
                  Подтвердить
                </button>
                <button
                  class="action-btn action-btn--danger"
                  @click="emit('reject', team.id)"
                >
                  Отклонить
                </button>
              </div>
              <span v-else class="text-xs font-mono" style="color: hsl(var(--muted))">—</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Row count -->
    <p class="text-xs font-mono" style="color: hsl(var(--muted))">
      Показано: {{ filteredTeams.length }} / {{ teams.length }}
    </p>
  </div>
</template>

<style scoped>
.action-btn {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-family: 'Manrope', sans-serif;
  font-weight: 600;
  border: 1px solid transparent;
  cursor: pointer;
  transition: opacity 0.15s;
  white-space: nowrap;
}

.action-btn:hover {
  opacity: 0.8;
}

.action-btn--success {
  color: hsl(var(--success));
  background: hsl(var(--success) / 0.12);
  border-color: hsl(var(--success) / 0.3);
}

.action-btn--danger {
  color: hsl(var(--danger));
  background: hsl(var(--danger) / 0.12);
  border-color: hsl(var(--danger) / 0.3);
}
</style>
