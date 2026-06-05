<script setup lang="ts">
import { computed, onMounted, shallowRef } from 'vue'
import { RouterLink } from 'vue-router'
import { MapPin, Calendar, ChevronRight } from 'lucide-vue-next'
import { useEventsStore } from '@/stores/events'
import { useTeamsStore } from '@/stores/teams'
import { useAuthStore } from '@/stores/auth'
import StatusBadge from '@/components/common/StatusBadge.vue'
import ProgressBar from '@/components/common/ProgressBar.vue'
import TrackTable from '@/components/events/TrackTable.vue'
import { formatDate } from '@/types'

const props = defineProps<{ slug: string }>()

const eventsStore = useEventsStore()
const teamsStore  = useTeamsStore()
const auth        = useAuthStore()

// Загружаем команды капитана если ещё не загружены
onMounted(() => {
  if (auth.isCaptain && teamsStore.myTeams.length === 0) {
    teamsStore.fetchMe()
  }
})

// Зарегистрирован ли текущий капитан на это мероприятие
const alreadyJoined = computed(() =>
  auth.isCaptain && event.value
    ? teamsStore.myTeams.some((t) => t.eventId === event.value!.id)
    : false
)

const event = computed(() => eventsStore.getEventBySlug(props.slug))

const teams = computed(() =>
  event.value ? teamsStore.getTeamsByEvent(event.value.id) : []
)

/** Sum free slots across all tracks */
const totalFreeSlots = computed(() => {
  if (!event.value?.tracks) return 0
  return event.value.tracks.reduce((sum, t) => {
    const free = (t.limit ?? 0) - (t.filled ?? 0)
    return sum + Math.max(0, free)
  }, 0)
})

const totalLimit = computed(() => {
  if (!event.value?.tracks) return 0
  return event.value.tracks.reduce((sum, t) => sum + (t.limit ?? 0), 0)
})

const totalFilled = computed(() => totalLimit.value - totalFreeSlots.value)

const isClosed = computed(() => event.value?.status === 'closed')

type Tab = 'description' | 'tracks' | 'participants'
const activeTab = shallowRef<Tab>('description')

const tabs: { id: Tab; label: string }[] = [
  { id: 'description', label: 'Описание' },
  { id: 'tracks', label: 'Треки' },
  { id: 'participants', label: 'Участники' },
]
</script>

<template>
  <!-- 404 state -->
  <main
    v-if="!event"
    class="flex min-h-screen flex-col items-center justify-center gap-6 pt-24 section-padding"
    style="background-color: hsl(var(--background))"
  >
    <span class="font-mono text-7xl font-bold" style="color: hsl(var(--primary))">404</span>
    <h1 class="font-heading text-3xl font-bold" style="color: hsl(var(--foreground))">
      Событие не найдено
    </h1>
    <p class="font-body" style="color: hsl(var(--muted))">
      Возможно, оно было удалено или ссылка устарела.
    </p>
    <RouterLink to="/events" class="btn-ghost">← Все события</RouterLink>
  </main>

  <!-- Event detail -->
  <main
    v-else
    class="min-h-screen pt-24 pb-20 section-padding"
    style="background-color: hsl(var(--background))"
  >
    <div class="mx-auto max-w-6xl">

      <!-- Breadcrumb -->
      <nav class="mb-6 flex items-center gap-1 font-mono text-xs" style="color: hsl(var(--muted))">
        <RouterLink
          to="/events"
          class="transition-colors hover:text-[hsl(var(--foreground))]"
        >
          События
        </RouterLink>
        <ChevronRight :size="12" class="shrink-0" />
        <span style="color: hsl(var(--foreground))">{{ event.name }}</span>
      </nav>

      <header class="mb-10">
        <span class="mono-tag mb-4 inline-block">{{ event.type }}</span>

        <h1
          class="font-heading mb-5 font-black leading-[1.05] tracking-tight"
          style="font-size: clamp(36px, 5vw, 64px); color: hsl(var(--foreground))"
        >
          {{ event.name }}
        </h1>

        <div class="flex flex-wrap items-center gap-4">
          <!-- Date -->
          <div class="flex items-center gap-1.5 font-body text-sm" style="color: hsl(var(--muted))">
            <Calendar :size="14" class="shrink-0" />
            <span>{{ formatDate(event.date) }}</span>
          </div>

          <!-- Location -->
          <div class="flex items-center gap-1.5 font-body text-sm" style="color: hsl(var(--muted))">
            <MapPin :size="14" class="shrink-0" />
            <span>{{ event.location }}</span>
          </div>

          <StatusBadge :status="event.status" />
        </div>
      </header>

      <div class="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-10">

        <!-- LEFT: Tabs -->
        <div class="flex-1 min-w-0">

          <!-- Tab bar -->
          <div
            class="mb-6 flex gap-0 border-b"
            style="border-color: hsl(var(--border))"
          >
            <button
              v-for="tab in tabs"
              :key="tab.id"
              class="px-5 py-2.5 font-body text-sm font-medium transition-colors"
              :style="
                activeTab === tab.id
                  ? 'color: hsl(var(--primary)); border-bottom: 2px solid hsl(var(--primary)); margin-bottom: -1px'
                  : 'color: hsl(var(--muted)); border-bottom: 2px solid transparent; margin-bottom: -1px'
              "
              @click="activeTab = tab.id"
            >
              {{ tab.label }}
            </button>
          </div>

          <!-- Tab: Description -->
          <div v-show="activeTab === 'description'">
            <p
              class="font-body text-sm leading-relaxed whitespace-pre-line"
              style="color: hsl(var(--foreground))"
            >{{ event.fullDescription }}</p>
          </div>

          <!-- Tab: Tracks -->
          <div v-show="activeTab === 'tracks'">
            <TrackTable
              :tracks="event.tracks"
              :show-register-link="true"
              :event-slug="event.slug"
            />
          </div>

          <!-- Tab: Participants -->
          <div v-show="activeTab === 'participants'">
            <template v-if="event.participantsPublic">
              <div v-if="teams.length > 0" class="flex flex-col gap-3">
                <div
                  v-for="team in teams"
                  :key="team.id"
                  class="card-glass rounded-lg px-4 py-3 flex items-center justify-between"
                >
                  <span class="font-body text-sm font-medium" style="color: hsl(var(--foreground))">
                    {{ team.name }}
                  </span>
                  <span class="font-mono text-xs" style="color: hsl(var(--muted))">
                    {{ team.members?.length ?? 0 }} чел.
                  </span>
                </div>
              </div>
              <p v-else class="font-body text-sm" style="color: hsl(var(--muted))">
                Команд пока нет.
              </p>
            </template>
            <div
              v-else
              class="flex items-center gap-3 rounded-lg border px-4 py-3"
              style="border-color: hsl(var(--border)); background-color: hsl(var(--surface))"
            >
              <span class="font-body text-sm" style="color: hsl(var(--muted))">
                Список участников не публичный
              </span>
            </div>
          </div>
        </div>

        <!-- RIGHT: Registration card -->
        <aside class="w-full lg:w-80 lg:shrink-0 lg:sticky lg:top-28">
          <div class="card-glass rounded-2xl p-6">
            <h2
              class="font-heading mb-4 text-lg font-bold"
              style="color: hsl(var(--foreground))"
            >
              Регистрация команды
            </h2>

            <!-- Status -->
            <div class="mb-4">
              <StatusBadge :status="event.status" />
            </div>

            <!-- Slots summary -->
            <div class="mb-3 flex items-center justify-between font-body text-sm">
              <span style="color: hsl(var(--muted))">Свободных мест</span>
              <span
                class="font-mono font-semibold"
                :style="totalFreeSlots === 0 ? 'color: hsl(var(--danger))' : 'color: hsl(var(--success))'"
              >
                {{ totalFreeSlots }} / {{ totalLimit }}
              </span>
            </div>

            <!-- Progress bar -->
            <div class="mb-6">
              <ProgressBar
                :filled="totalFilled"
                :limit="totalLimit"
                :show-label="false"
                :height="6"
              />
            </div>

            <!-- CTA -->
            <template v-if="!isClosed">
              <!-- Капитан уже зарегистрирован на это мероприятие -->
              <template v-if="alreadyJoined">
                <div
                  class="mb-3 rounded-lg px-4 py-2.5 text-center font-body text-sm"
                  style="background: hsl(var(--success) / 0.1); color: hsl(var(--success))"
                >
                  Вы уже участвуете
                </div>
                <RouterLink
                  to="/cabinet"
                  class="btn-ghost block w-full text-center text-sm"
                >
                  Сменить направление →
                </RouterLink>
              </template>

              <!-- Капитан ещё не зарегистрирован — быстрая регистрация -->
              <RouterLink
                v-else-if="auth.isCaptain"
                :to="`/events/${event.slug}/register`"
                class="btn-primary block w-full text-center mb-3"
              >
                Участвовать в мероприятии →
              </RouterLink>

              <!-- Не авторизован — обе кнопки -->
              <template v-else>
                <RouterLink
                  :to="`/events/${event.slug}/register`"
                  class="btn-primary block w-full text-center mb-3"
                >
                  Зарегистрировать команду →
                </RouterLink>
                <RouterLink
                  :to="`/login?redirect=/events/${event.slug}/register`"
                  class="btn-ghost block w-full text-center text-sm"
                >
                  Войти в аккаунт
                </RouterLink>
              </template>
            </template>

            <div v-else>
              <button
                disabled
                class="block w-full cursor-not-allowed rounded-lg px-5 py-2.5 text-center font-body text-sm font-medium opacity-40"
                style="
                  background-color: hsl(var(--surface-raised));
                  color: hsl(var(--muted));
                  border: 1px solid hsl(var(--border));
                "
              >
                Зарегистрировать команду
              </button>
              <p
                class="mt-3 text-center font-body text-xs"
                style="color: hsl(var(--danger))"
              >
                Регистрация закрыта
              </p>
            </div>
          </div>
        </aside>

      </div>
    </div>
  </main>
</template>

<style scoped>
/* Keep tab underline crisp against border */
button {
  background: none;
  border: none;
  cursor: pointer;
  outline-offset: 2px;
}
</style>
