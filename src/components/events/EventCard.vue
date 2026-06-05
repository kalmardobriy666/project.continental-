<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { Calendar } from 'lucide-vue-next'
import type { Event } from '@/types'
import { EVENT_TYPE_LABELS, formatDate } from '@/types'
import StatusBadge from '@/components/common/StatusBadge.vue'
import ProgressBar from '@/components/common/ProgressBar.vue'
import { useScrollReveal } from '@/composables/useScrollReveal'

const props = defineProps<{
  event: Event
}>()

const { el, isVisible } = useScrollReveal(0.12)

const typeLabel = computed(() => EVENT_TYPE_LABELS[props.event.type])

const aggregateFilled = computed(() =>
  props.event.tracks.reduce((sum, t) => sum + t.filled, 0),
)

const aggregateLimit = computed(() =>
  props.event.tracks.reduce((sum, t) => sum + t.limit, 0),
)
</script>

<template>
  <article
    ref="el"
    class="event-card"
    :class="{ 'is-visible': isVisible }"
  >
    <!-- Event type tag -->
    <span class="event-type font-mono">{{ typeLabel }}</span>

    <!-- Event name -->
    <h3 class="event-name font-heading">{{ event.name }}</h3>

    <!-- Description -->
    <p class="event-description font-body">{{ event.description }}</p>

    <!-- Date -->
    <div class="event-date">
      <Calendar :size="13" class="date-icon" />
      <span class="font-mono date-text">{{ formatDate(event.date) }}</span>
    </div>

    <!-- Spots progress -->
    <div class="event-progress">
      <ProgressBar
        :filled="aggregateFilled"
        :limit="aggregateLimit"
        :show-label="true"
      />
    </div>

    <!-- Footer: status + link -->
    <div class="event-footer">
      <StatusBadge :status="event.status" />
      <RouterLink
        :to="`/events/${event.slug}`"
        class="event-link font-mono"
      >
        Подробнее →
      </RouterLink>
    </div>
  </article>
</template>

<style scoped>
.event-card {
  background: hsl(var(--surface) / 0.8);
  border: 1px solid hsl(var(--border));
  border-radius: 12px;
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  backdrop-filter: blur(12px);
  transition:
    border-color 0.25s ease,
    box-shadow 0.25s ease,
    opacity 0.5s ease,
    transform 0.5s ease;

  /* scroll reveal — hidden by default */
  opacity: 0;
  transform: translateY(20px);
}

.event-card.is-visible {
  opacity: 1;
  transform: translateY(0);
}

.event-card:hover {
  border-color: hsl(var(--primary) / 0.3);
  box-shadow:
    0 0 0 1px hsl(var(--primary) / 0.08),
    0 4px 32px hsl(var(--primary) / 0.12),
    0 1px 8px hsl(var(--background) / 0.6);
}

/* Type tag */
.event-type {
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.08em;
  color: hsl(var(--muted));
  text-transform: uppercase;
}

/* Event name */
.event-name {
  font-size: 18px;
  font-weight: 600;
  color: hsl(var(--foreground));
  line-height: 1.35;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Description */
.event-description {
  font-size: 14px;
  color: hsl(var(--muted));
  line-height: 1.55;
  margin: 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Date row */
.event-date {
  display: flex;
  align-items: center;
  gap: 6px;
}

.date-icon {
  color: hsl(var(--muted));
  flex-shrink: 0;
}

.date-text {
  font-size: 12px;
  color: hsl(var(--muted));
}

/* Progress section */
.event-progress {
  /* intentionally no extra gap — ProgressBar handles internal spacing */
}

/* Footer row */
.event-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: auto;
}

/* Подробнее link */
.event-link {
  font-size: 12px;
  font-weight: 500;
  color: hsl(var(--primary));
  text-decoration: none;
  letter-spacing: 0.02em;
  transition: color 0.2s ease, opacity 0.2s ease;
  white-space: nowrap;
}

.event-link:hover {
  color: hsl(var(--primary-dark));
  opacity: 0.85;
}
</style>
