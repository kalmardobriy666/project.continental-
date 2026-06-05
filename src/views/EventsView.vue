<script setup lang="ts">
import { computed, useTemplateRef, onMounted } from 'vue'
import { useEventsStore } from '@/stores/events'
import EventCard from '@/components/events/EventCard.vue'
import EventFilters from '@/components/events/EventFilters.vue'
import { useScrollReveal } from '@/composables/useScrollReveal'
import type { EventTypeFilter } from '@/types'

const eventsStore = useEventsStore()

const filteredEvents = computed(() => eventsStore.filteredEvents)

const activeFilter = computed<EventTypeFilter>({
  get: () => eventsStore.activeFilter,
  set: (val) => eventsStore.setFilter(val),
})

const gridRef = useTemplateRef<HTMLElement>('grid')
useScrollReveal(gridRef)
</script>

<template>
  <main class="min-h-screen pt-24 section-padding" style="background-color: hsl(var(--background))">
    <div class="mx-auto max-w-6xl">

      <!-- Page header -->
      <header class="mb-8">
        <h1
          class="font-heading text-5xl font-bold leading-tight md:text-6xl"
          style="color: hsl(var(--foreground))"
        >
          События
        </h1>
        <p class="mt-3 font-body font-light" style="color: hsl(var(--muted))">
          Хакатоны, соревнования и мастер-классы в IT-Куб.
        </p>
      </header>

      <!-- Filters -->
      <div class="mb-8">
        <EventFilters v-model="activeFilter" />
      </div>

      <!-- Events grid -->
      <div
        v-if="filteredEvents.length > 0"
        ref="grid"
        class="stagger-children grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        <EventCard
          v-for="event in filteredEvents"
          :key="event.id"
          :event="event"
        />
      </div>

      <!-- Empty state -->
      <div
        v-else
        class="flex flex-col items-center justify-center py-24 text-center"
      >
        <!-- Simple inbox SVG illustration -->
        <svg
          width="96"
          height="96"
          viewBox="0 0 96 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          class="mb-6 opacity-40"
          aria-hidden="true"
        >
          <rect
            x="8"
            y="28"
            width="80"
            height="56"
            rx="6"
            stroke="hsl(var(--muted))"
            stroke-width="2"
            fill="none"
          />
          <path
            d="M8 52h20l8 12h24l8-12h20"
            stroke="hsl(var(--muted))"
            stroke-width="2"
            stroke-linejoin="round"
            fill="none"
          />
          <path
            d="M32 28V20a16 16 0 0132 0v8"
            stroke="hsl(var(--muted))"
            stroke-width="2"
            fill="none"
          />
          <circle cx="48" cy="58" r="3" fill="hsl(var(--muted))" />
        </svg>

        <h2
          class="font-heading mb-2 text-2xl font-bold"
          style="color: hsl(var(--foreground))"
        >
          Событий не найдено
        </h2>
        <p class="font-body font-light" style="color: hsl(var(--muted))">
          Попробуйте изменить фильтр
        </p>
      </div>

    </div>
  </main>
</template>

<style scoped>
/* Stagger children handled via global CSS classes from design system.
   These scoped rules add per-item delays for the grid items. */
.stagger-children > *:nth-child(1)  { transition-delay: 0.05s; }
.stagger-children > *:nth-child(2)  { transition-delay: 0.10s; }
.stagger-children > *:nth-child(3)  { transition-delay: 0.15s; }
.stagger-children > *:nth-child(4)  { transition-delay: 0.20s; }
.stagger-children > *:nth-child(5)  { transition-delay: 0.25s; }
.stagger-children > *:nth-child(6)  { transition-delay: 0.30s; }
.stagger-children > *:nth-child(7)  { transition-delay: 0.35s; }
.stagger-children > *:nth-child(8)  { transition-delay: 0.40s; }
.stagger-children > *:nth-child(9)  { transition-delay: 0.45s; }
.stagger-children > *:nth-child(10) { transition-delay: 0.50s; }
.stagger-children > *:nth-child(11) { transition-delay: 0.55s; }
.stagger-children > *:nth-child(12) { transition-delay: 0.60s; }
</style>
