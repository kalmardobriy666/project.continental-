<script setup lang="ts">
import { computed, onMounted, shallowRef, watch } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import AdminInviteCodesTable from '@/components/admin/AdminInviteCodesTable.vue'
import { useEventsStore } from '@/stores/events'

const eventsStore = useEventsStore()

const selectedEventId = shallowRef<string>(
  eventsStore.events.length > 0 ? eventsStore.events[0].id : ''
)

onMounted(async () => {
  if (eventsStore.events.length === 0) await eventsStore.fetchEvents()
  if (!selectedEventId.value && eventsStore.events.length > 0) {
    selectedEventId.value = eventsStore.events[0].id
  }
})

watch(
  () => eventsStore.events,
  (events) => {
    if (!events.find(e => e.id === selectedEventId.value)) {
      selectedEventId.value = events.length > 0 ? events[0].id : ''
    }
  },
)

const selectedEvent = computed(() =>
  eventsStore.events.find(e => e.id === selectedEventId.value) ?? null
)
</script>

<template>
  <AdminLayout>
    <main class="flex-1 overflow-y-auto p-5 lg:p-8">

      <!-- Шапка -->
      <div class="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h2 class="font-heading text-xl lg:text-2xl font-bold mb-1" style="color: hsl(var(--foreground));">
            Инвайт-коды
          </h2>
          <p class="font-body text-sm" style="color: hsl(var(--muted));">
            Управление кодами приглашения для событий
          </p>
        </div>

        <div class="flex items-center gap-3">
          <label for="codes-event-selector" class="font-body text-sm font-medium" style="color: hsl(var(--muted));">
            Событие:
          </label>
          <select id="codes-event-selector" v-model="selectedEventId" class="input-field font-body text-sm">
            <option v-for="event in eventsStore.events" :key="event.id" :value="event.id">
              {{ event.name }}
            </option>
          </select>
        </div>
      </div>

      <div v-if="selectedEvent" class="flex items-center gap-3 mb-6">
        <span class="font-body text-sm" style="color: hsl(var(--muted));">Коды для события:</span>
        <span class="mono-tag font-mono text-xs px-2 py-1 rounded" style="color: hsl(var(--primary)); border-color: hsl(var(--primary) / 0.3);">
          {{ selectedEvent.name }}
        </span>
      </div>

      <div v-if="selectedEventId">
        <AdminInviteCodesTable :event-id="selectedEventId" />
      </div>

      <div
        v-else
        class="card-glass rounded-xl p-12 flex flex-col items-center justify-center text-center"
      >
        <p class="font-heading text-lg font-semibold mb-2" style="color: hsl(var(--foreground));">
          Нет доступных событий
        </p>
        <p class="font-body text-sm" style="color: hsl(var(--muted));">
          Создайте событие, чтобы управлять инвайт-кодами
        </p>
      </div>

    </main>
  </AdminLayout>
</template>
