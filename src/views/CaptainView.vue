<script setup lang="ts">
import { computed, onMounted, reactive, shallowRef } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { Menu, X, ChevronDown, ChevronUp, User, Tag, Clock, MapPin } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useTeamsStore } from '@/stores/teams'
import { useEventsStore } from '@/stores/events'
import { TEAM_STATUS_LABELS, formatDate } from '@/types'
import type { Team, Track } from '@/types'
import CaptainSidebar from '@/components/layout/CaptainSidebar.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import ProgressBar from '@/components/common/ProgressBar.vue'

const router      = useRouter()
const auth        = useAuthStore()
const teamsStore  = useTeamsStore()
const eventsStore = useEventsStore()

if (!auth.isCaptain) {
  router.replace('/login')
}

onMounted(async () => {
  await Promise.all([
    teamsStore.fetchMe(),
    eventsStore.events.length === 0 ? eventsStore.fetchEvents() : Promise.resolve(),
  ])
})

const myTeams    = computed(() => teamsStore.myTeams)
const sidebarOpen = shallowRef(false)

// Раскрытые карточки
const expandedId = shallowRef<string | null>(null)
function toggleExpand(id: string) {
  expandedId.value = expandedId.value === id ? null : id
}

// Редактирование
const editingId = shallowRef<string | null>(null)
const isSaving  = shallowRef(false)
const saveError = shallowRef('')
const editForm  = reactive({ teamName: '', captainName: '', email: '', phone: '' })

function startEdit(team: Team) {
  editForm.teamName    = team.name
  editForm.captainName = team.captainName
  editForm.email       = team.email  // только для отображения, не отправляется
  editForm.phone       = team.phone
  saveError.value      = ''
  editingId.value      = team.id
}

function cancelEdit() {
  editingId.value = null
  saveError.value = ''
}

async function saveEdit(teamId: string) {
  isSaving.value  = true
  saveError.value = ''
  try {
    await teamsStore.updateTeam(teamId, {
      name:        editForm.teamName,
      captainName: editForm.captainName,
      phone:       editForm.phone,
    })
    editingId.value = null
  } catch {
    saveError.value = 'Ошибка при сохранении. Попробуйте снова.'
  } finally {
    isSaving.value = false
  }
}

// Смена направления
const trackModalTeam    = shallowRef<Team | null>(null)
const isChangingTrack   = shallowRef(false)
const trackChangeError  = shallowRef('')
const selectedNewTrackId = shallowRef('')

const tracksForModal = computed(() =>
  trackModalTeam.value
    ? eventsStore.getEventById(trackModalTeam.value.eventId)?.tracks ?? []
    : []
)

function openTrackModal(team: Team) {
  trackModalTeam.value     = team
  selectedNewTrackId.value = team.trackId
  trackChangeError.value   = ''
}

function closeTrackModal() {
  trackModalTeam.value = null
}

async function confirmTrackChange() {
  if (!selectedNewTrackId.value || !trackModalTeam.value) return
  isChangingTrack.value  = true
  trackChangeError.value = ''
  try {
    const track = tracksForModal.value.find((t: Track) => t.id === selectedNewTrackId.value)
    await teamsStore.updateTeam(trackModalTeam.value.id, {
      trackId:   selectedNewTrackId.value,
      trackName: track?.name ?? '',
    })
    closeTrackModal()
  } catch {
    trackChangeError.value = 'Ошибка при смене направления.'
  } finally {
    isChangingTrack.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen" style="background: hsl(var(--background))">

    <!-- Мобильный оверлей -->
    <Transition
      enter-active-class="transition-opacity duration-200"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-200"
      leave-to-class="opacity-0"
    >
      <div
        v-if="sidebarOpen"
        class="fixed inset-0 z-20 lg:hidden"
        style="background: rgba(0,0,0,0.6)"
        @click="sidebarOpen = false"
      />
    </Transition>

    <!-- Сайдбар -->
    <aside
      :class="[
        'fixed inset-y-0 left-0 z-30 transition-transform duration-300 lg:static lg:translate-x-0',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full',
      ]"
    >
      <CaptainSidebar />
    </aside>

    <!-- Основное содержимое -->
    <div class="flex flex-1 flex-col overflow-hidden">

      <!-- Мобильная шапка -->
      <header
        class="flex items-center gap-4 border-b px-4 py-3 lg:hidden"
        style="background: hsl(var(--surface)); border-color: hsl(var(--border))"
      >
        <button style="color: hsl(var(--muted))" @click="sidebarOpen = true">
          <Menu :size="20" />
        </button>
        <span class="font-heading text-sm" style="color: hsl(var(--foreground))">IT-КУБ</span>
      </header>

      <!-- Контент -->
      <main class="flex-1 overflow-y-auto p-6 lg:p-8">

        <div class="mb-6 flex items-center justify-between">
          <h2 class="font-heading text-xl" style="color: hsl(var(--foreground))">
            Мои мероприятия
          </h2>
          <RouterLink to="/events" class="btn-ghost text-sm">
            Другие мероприятия →
          </RouterLink>
        </div>

        <!-- Загрузка -->
        <div
          v-if="teamsStore.loading"
          class="card-glass flex items-center justify-center px-8 py-14"
        >
          <span
            class="inline-block h-6 w-6 animate-spin rounded-full border-2"
            style="border-color: hsl(var(--border)); border-top-color: hsl(var(--primary))"
          />
        </div>

        <!-- Нет заявок -->
        <div
          v-else-if="myTeams.length === 0"
          class="card-glass flex flex-col items-center gap-3 px-8 py-14 text-center"
        >
          <span class="mono-tag" style="color: hsl(var(--warning))">пусто</span>
          <p class="font-body text-sm" style="color: hsl(var(--muted))">
            Вы ещё не зарегистрированы ни на одно мероприятие.
          </p>
          <RouterLink to="/events" class="btn-primary mt-2">Посмотреть мероприятия →</RouterLink>
        </div>

        <!-- Список мероприятий -->
        <div v-else class="flex flex-col gap-4">
          <div
            v-for="team in myTeams"
            :key="team.id"
            class="card-glass rounded-2xl overflow-hidden"
          >
            <!-- Шапка карточки -->
            <button
              class="w-full flex items-center justify-between px-6 py-4 text-left"
              @click="toggleExpand(team.id)"
            >
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-3 flex-wrap">
                  <h3 class="font-heading text-base font-bold" style="color: hsl(var(--foreground))">
                    {{ team.eventName || 'Мероприятие' }}
                  </h3>
                  <StatusBadge :status="team.status" />
                </div>
                <div class="flex items-center gap-4 mt-1">
                  <span class="font-mono text-xs" style="color: hsl(var(--muted))">
                    Команда: {{ team.name }}
                  </span>
                  <span class="font-mono text-xs" style="color: hsl(var(--muted))">
                    Трек: {{ team.trackName }}
                  </span>
                </div>
              </div>
              <component
                :is="expandedId === team.id ? ChevronUp : ChevronDown"
                :size="18"
                style="color: hsl(var(--muted)); flex-shrink: 0; margin-left: 12px"
              />
            </button>

            <!-- Раскрытые детали -->
            <div v-if="expandedId === team.id" class="border-t px-6 pb-6 pt-4" style="border-color: hsl(var(--border))">

              <!-- Детали мероприятия -->
              <div
                v-if="eventsStore.getEventById(team.eventId)"
                class="mb-5 rounded-xl p-4"
                style="background:hsl(var(--surface-raised));border:1px solid hsl(var(--border))"
              >
                <div class="flex flex-wrap items-center gap-3 mb-3">
                  <span class="mono-tag text-xs" style="color:hsl(var(--primary))">
                    {{ (eventsStore.getEventById(team.eventId)?.type ?? '').toUpperCase() }}
                  </span>
                  <span v-if="eventsStore.getEventById(team.eventId)?.location"
                        class="flex items-center gap-1 font-mono text-xs" style="color:hsl(var(--muted))">
                    <MapPin :size="12" />
                    {{ eventsStore.getEventById(team.eventId)?.location }}
                  </span>
                </div>

                <div class="flex flex-wrap gap-4 mb-3">
                  <div v-if="eventsStore.getEventById(team.eventId)?.date">
                    <p class="mono-tag mb-0.5">Начало</p>
                    <p class="font-mono text-sm" style="color:hsl(var(--foreground))">
                      {{ formatDate(eventsStore.getEventById(team.eventId)?.date ?? '') }}
                    </p>
                  </div>
                  <div v-if="eventsStore.getEventById(team.eventId)?.dateEnd">
                    <p class="mono-tag mb-0.5">Конец</p>
                    <p class="font-mono text-sm" style="color:hsl(var(--foreground))">
                      {{ formatDate(eventsStore.getEventById(team.eventId)?.dateEnd ?? '') }}
                    </p>
                  </div>
                  <div v-if="eventsStore.getEventById(team.eventId)?.registrationDeadline">
                    <p class="mono-tag mb-0.5">Дедлайн регистрации</p>
                    <p class="font-mono text-sm" style="color:hsl(var(--foreground))">
                      {{ formatDate(eventsStore.getEventById(team.eventId)?.registrationDeadline ?? '') }}
                    </p>
                  </div>
                </div>

                <p class="font-body text-sm leading-relaxed" style="color:hsl(var(--muted))">
                  {{ eventsStore.getEventById(team.eventId)?.description }}
                </p>
                <p
                  v-if="eventsStore.getEventById(team.eventId)?.fullDescription"
                  class="font-body text-sm leading-relaxed mt-2 whitespace-pre-line"
                  style="color:hsl(var(--foreground))"
                >
                  {{ eventsStore.getEventById(team.eventId)?.fullDescription }}
                </p>
              </div>

              <!-- Инфо-сетка -->
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                <!-- Статус -->
                <div class="rounded-xl p-4 flex flex-col gap-2 sm:col-span-2"
                     style="background:hsl(var(--surface-raised));border:1px solid hsl(var(--border))">
                  <span class="mono-tag">Статус заявки</span>
                  <StatusBadge :status="team.status" />
                </div>

                <!-- Направление -->
                <div class="rounded-xl p-4 flex flex-col gap-2 sm:col-span-2"
                     style="background:hsl(var(--surface-raised));border:1px solid hsl(var(--border))">
                  <span class="mono-tag">Направление</span>
                  <div class="flex items-center gap-2">
                    <Tag :size="14" style="color:hsl(var(--primary));flex-shrink:0" />
                    <span class="font-body text-sm font-medium" style="color:hsl(var(--foreground))">
                      {{ team.trackName }}
                    </span>
                  </div>
                </div>

                <!-- Капитан -->
                <div class="rounded-xl p-4 flex flex-col gap-2 sm:col-span-2"
                     style="background:hsl(var(--surface-raised));border:1px solid hsl(var(--border))">
                  <span class="mono-tag">Капитан</span>
                  <div class="flex items-center gap-2">
                    <User :size="14" style="color:hsl(var(--muted));flex-shrink:0" />
                    <span class="font-body text-sm font-medium" style="color:hsl(var(--foreground))">
                      {{ team.captainName }}
                    </span>
                  </div>
                </div>

                <!-- Дата регистрации -->
                <div class="rounded-xl p-4 flex flex-col gap-2 sm:col-span-2"
                     style="background:hsl(var(--surface-raised));border:1px solid hsl(var(--border))">
                  <span class="mono-tag">Зарегистрирован</span>
                  <div class="flex items-center gap-2">
                    <Clock :size="14" style="color:hsl(var(--muted));flex-shrink:0" />
                    <span class="font-mono text-sm" style="color:hsl(var(--foreground))">
                      {{ formatDate(team.registeredAt) }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Форма редактирования -->
              <Transition
                enter-active-class="transition-all duration-200"
                enter-from-class="opacity-0 -translate-y-1"
                leave-active-class="transition-all duration-150"
                leave-to-class="opacity-0 -translate-y-1"
              >
                <div v-if="editingId === team.id" class="mb-5 rounded-xl p-5" style="background: hsl(var(--surface-raised)); border: 1px solid hsl(var(--border))">
                  <div class="grid gap-4 sm:grid-cols-2 mb-4">
                    <div>
                      <label class="font-body mb-1.5 block text-xs" style="color: hsl(var(--muted))">Название команды</label>
                      <input v-model="editForm.teamName" type="text" class="input-field" />
                    </div>
                    <div>
                      <label class="font-body mb-1.5 block text-xs" style="color: hsl(var(--muted))">ФИО капитана</label>
                      <input v-model="editForm.captainName" type="text" class="input-field" />
                    </div>
                    <div>
                      <label class="font-body mb-1.5 block text-xs" style="color: hsl(var(--muted))">Email</label>
                      <input
                        :value="editForm.email"
                        type="email"
                        class="input-field"
                        disabled
                        style="opacity:0.5;cursor:not-allowed"
                        title="Email нельзя изменить"
                      />
                    </div>
                    <div>
                      <label class="font-body mb-1.5 block text-xs" style="color: hsl(var(--muted))">Телефон</label>
                      <input v-model="editForm.phone" type="tel" class="input-field" />
                    </div>
                  </div>
                  <p
                    v-if="saveError"
                    class="font-mono mb-3 rounded-md px-3 py-2 text-xs"
                    style="background: hsl(var(--danger) / 0.1); color: hsl(var(--danger))"
                  >{{ saveError }}</p>
                  <div class="flex items-center gap-3">
                    <button
                      class="btn-primary flex items-center gap-2 text-sm"
                      :disabled="isSaving"
                      @click="saveEdit(team.id)"
                    >
                      <span
                        v-if="isSaving"
                        class="inline-block h-4 w-4 animate-spin rounded-full border-2"
                        style="border-color:rgba(255,255,255,0.3);border-top-color:white"
                      />
                      <Save v-else :size="14" />
                      {{ isSaving ? 'Сохранение…' : 'Сохранить' }}
                    </button>
                    <button class="btn-ghost text-sm" :disabled="isSaving" @click="cancelEdit">Отмена</button>
                  </div>
                </div>
              </Transition>

              <!-- Действия -->
              <div class="flex items-center gap-3 pt-2 border-t" style="border-color: hsl(var(--border))">
                <button class="btn-ghost text-sm" @click="openTrackModal(team)">
                  Сменить направление
                </button>
              </div>
            </div>
          </div>
        </div>

      </main>
    </div>

    <!-- Модальное окно смены направления -->
    <Transition
      enter-active-class="transition-opacity duration-200"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-200"
      leave-to-class="opacity-0"
    >
      <div
        v-if="trackModalTeam"
        class="fixed inset-0 z-40 flex items-center justify-center px-4"
        style="background: rgba(0,0,0,0.7)"
        @click.self="closeTrackModal"
      >
        <div class="card-glass w-full max-w-md p-6">
          <div class="mb-5 flex items-center justify-between">
            <h3 class="font-heading text-base" style="color: hsl(var(--foreground))">
              Сменить направление
            </h3>
            <button style="color: hsl(var(--muted))" @click="closeTrackModal">
              <X :size="18" />
            </button>
          </div>

          <div class="flex flex-col gap-2">
            <button
              v-for="track in tracksForModal"
              :key="track.id"
              class="flex items-center justify-between rounded-lg border px-4 py-3 text-left transition-colors duration-150"
              :style="{
                background:  selectedNewTrackId === track.id ? 'hsl(var(--primary) / 0.1)' : 'hsl(var(--surface))',
                borderColor: selectedNewTrackId === track.id ? 'hsl(var(--primary))' : 'hsl(var(--border))',
                color:       selectedNewTrackId === track.id ? 'hsl(var(--foreground))' : 'hsl(var(--muted))',
                opacity:     track.filled >= track.limit && selectedNewTrackId !== track.id ? '0.5' : '1',
                cursor:      track.filled >= track.limit ? 'not-allowed' : 'pointer',
              }"
              :disabled="track.filled >= track.limit"
              @click="track.filled < track.limit && (selectedNewTrackId = track.id)"
            >
              <div>
                <p class="font-body text-sm">{{ track.name }}</p>
                <p class="font-mono mt-0.5 text-xs" style="color: hsl(var(--muted))">
                  {{ track.limit - track.filled }} мест свободно
                </p>
              </div>
              <ProgressBar :filled="track.filled" :limit="track.limit" class="w-20" />
            </button>
          </div>

          <p
            v-if="trackChangeError"
            class="font-mono mt-4 rounded-md px-3 py-2 text-xs"
            style="background: hsl(var(--danger) / 0.1); color: hsl(var(--danger))"
          >{{ trackChangeError }}</p>

          <div class="mt-5 flex items-center gap-3">
            <button
              class="btn-primary flex items-center gap-2"
              :disabled="isChangingTrack || !selectedNewTrackId"
              @click="confirmTrackChange"
            >
              <span
                v-if="isChangingTrack"
                class="inline-block h-4 w-4 animate-spin rounded-full border-2"
                style="border-color:rgba(255,255,255,0.3);border-top-color:white"
              />
              {{ isChangingTrack ? 'Сохранение…' : 'Подтвердить' }}
            </button>
            <button class="btn-ghost" @click="closeTrackModal">Отмена</button>
          </div>
        </div>
      </div>
    </Transition>

  </div>
</template>
