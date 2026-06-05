<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { Pencil, XCircle, CheckCircle2 } from 'lucide-vue-next'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import AdminStatsCards from '@/components/admin/AdminStatsCards.vue'
import ProgressBar from '@/components/common/ProgressBar.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import { useEventsStore } from '@/stores/events'
import { useTeamsStore } from '@/stores/teams'

const eventsStore = useEventsStore()
const teamsStore  = useTeamsStore()

onMounted(async () => {
  await Promise.all([
    eventsStore.fetchEvents(),
    teamsStore.fetchAll(),
  ])
})

interface EventStats {
  totalTeams:     number
  totalFreeSlots: number
  tracksCount:    number
  confirmedTeams: number
}

function getEventStats(eventId: string): EventStats {
  const event      = eventsStore.events.find(e => e.id === eventId)
  const eventTeams = teamsStore.teams.filter(t => t.eventId === eventId)
  const totalFreeSlots = event
    ? event.tracks.reduce((s, t) => s + (t.limit - t.filled), 0)
    : 0
  return {
    totalTeams:     eventTeams.length,
    totalFreeSlots,
    tracksCount:    event?.tracks.length ?? 0,
    confirmedTeams: eventTeams.filter(t => t.status === 'confirmed').length,
  }
}

const eventDashboards = computed(() =>
  eventsStore.events.map(event => ({ event, stats: getEventStats(event.id) }))
)

function closeRegistration(eventId: string) { eventsStore.closeRegistration(eventId) }
function openRegistration(eventId: string)  { eventsStore.openRegistration(eventId)  }
</script>

<template>
  <AdminLayout>
    <main class="flex-1 overflow-y-auto p-5 lg:p-8">

      <!-- Шапка страницы -->
      <div class="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h2 class="font-heading text-xl lg:text-2xl font-bold mb-1" style="color: hsl(var(--foreground));">
            Дашборд
          </h2>
          <p class="font-body text-sm" style="color: hsl(var(--muted));">
            Обзор всех активных событий и команд
          </p>
        </div>
        <RouterLink to="/admin/events/create" class="btn-primary flex items-center gap-2 font-body text-sm">
          Создать событие
          <span class="text-base leading-none">+</span>
        </RouterLink>
      </div>

      <!-- Список событий -->
      <div v-if="eventDashboards.length > 0" class="flex flex-col gap-6">
        <div
          v-for="{ event, stats } in eventDashboards"
          :key="event.id"
          class="card-glass rounded-xl p-5 lg:p-6"
        >
          <!-- Название + бейдж + кнопки -->
          <div class="flex flex-wrap items-center gap-3 mb-6">
            <h3
              class="font-heading text-base lg:text-lg font-bold flex-1 min-w-0 truncate"
              style="color: hsl(var(--foreground));"
            >
              {{ event.name }}
            </h3>

            <StatusBadge :status="event.status" />

            <RouterLink
              :to="`/admin/events/${event.id}/edit`"
              class="btn-ghost flex items-center gap-1.5 text-xs px-3 py-1.5"
            >
              <Pencil :size="14" />
              Изменить
            </RouterLink>

            <button
              v-if="event.status !== 'closed'"
              class="btn-danger flex items-center gap-1.5 text-xs px-3 py-1.5"
              @click="closeRegistration(event.id)"
            >
              <XCircle :size="14" />
              Закрыть регистрацию
            </button>

            <button
              v-else
              class="btn-ghost flex items-center gap-1.5 text-xs px-3 py-1.5"
              style="color: hsl(var(--success)); border-color: hsl(var(--success) / 0.4);"
              @click="openRegistration(event.id)"
            >
              <CheckCircle2 :size="14" />
              Открыть регистрацию
            </button>
          </div>

          <!-- Статистика -->
          <AdminStatsCards
            :total-teams="stats.totalTeams"
            :total-free-slots="stats.totalFreeSlots"
            :tracks-count="stats.tracksCount"
            :confirmed-teams="stats.confirmedTeams"
            class="mb-6"
          />

          <!-- Таблица треков -->
          <div v-if="event.tracks.length > 0">
            <p
              class="font-heading text-xs font-semibold uppercase tracking-widest mb-3"
              style="color: hsl(var(--muted));"
            >
              Треки
            </p>
            <div class="overflow-x-auto rounded-lg">
              <table class="data-table w-full min-w-[480px]">
                <thead>
                  <tr>
                    <th class="font-body text-left">Трек</th>
                    <th class="font-body text-right">Лимит</th>
                    <th class="font-body text-right">Занято</th>
                    <th class="font-body text-right">Свободно</th>
                    <th class="font-body text-left w-36">Заполненность</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="track in event.tracks" :key="track.id">
                    <td class="font-body font-medium" style="color: hsl(var(--foreground));">
                      {{ track.name }}
                    </td>
                    <td class="font-mono text-right">
                      <span class="mono-tag">{{ track.limit }}</span>
                    </td>
                    <td class="font-mono text-right">
                      <span class="mono-tag">{{ track.filled }}</span>
                    </td>
                    <td class="font-mono text-right">
                      <span
                        class="mono-tag"
                        :style="{
                          color: (track.limit - track.filled) === 0
                            ? 'hsl(var(--danger))'
                            : (track.limit - track.filled) <= Math.ceil(track.limit * 0.2)
                              ? 'hsl(var(--warning))'
                              : 'hsl(var(--success))',
                        }"
                      >
                        {{ track.limit - track.filled }}
                      </span>
                    </td>
                    <td>
                      <ProgressBar :filled="track.filled" :limit="track.limit" class="w-full" />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <p v-else class="font-body text-sm italic" style="color: hsl(var(--muted));">
            Треки не добавлены
          </p>
        </div>
      </div>

      <!-- Пустой список -->
      <div
        v-else
        class="card-glass rounded-xl p-12 lg:p-16 flex flex-col items-center justify-center text-center"
      >
        <Pencil :size="48" class="mb-4" style="color: hsl(var(--muted));" />
        <p class="font-heading text-lg font-semibold mb-2" style="color: hsl(var(--foreground));">
          Событий пока нет
        </p>
        <p class="font-body text-sm mb-6" style="color: hsl(var(--muted));">
          Создайте первое событие, чтобы начать работу
        </p>
        <RouterLink to="/admin/events/create" class="btn-primary font-body text-sm">
          Создать событие +
        </RouterLink>
      </div>

    </main>
  </AdminLayout>
</template>
