<script setup lang="ts">
import { computed } from 'vue'
import type { Track } from '@/types'
import ProgressBar from '@/components/common/ProgressBar.vue'

const props = defineProps<{
  tracks: Track[]
  selectedTrackId: string
}>()

const emit = defineEmits<{
  select: [trackId: string]
}>()

function isFull(track: Track): boolean {
  return track.filled >= track.limit
}

function freeSpots(track: Track): number {
  return Math.max(track.limit - track.filled, 0)
}

function cardClasses(track: Track): Record<string, boolean> {
  return {
    'track-card': true,
    selected: track.id === props.selectedTrackId && !isFull(track),
    disabled: isFull(track),
  }
}

function handleSelect(track: Track): void {
  if (!isFull(track)) {
    emit('select', track.id)
  }
}
</script>

<template>
  <div class="track-grid">
    <button
      v-for="track in tracks"
      :key="track.id"
      :class="cardClasses(track)"
      :disabled="isFull(track)"
      type="button"
      @click="handleSelect(track)"
    >
      <div class="track-header">
        <h3 class="track-name font-heading">{{ track.name }}</h3>
        <span
          v-if="isFull(track)"
          class="no-spots-badge"
        >
          Нет мест
        </span>
        <span
          v-else
          class="free-spots font-mono"
        >
          {{ freeSpots(track) }}&nbsp;св.
        </span>
      </div>

      <p
        v-if="track.description"
        class="track-description font-body"
      >
        {{ track.description }}
      </p>

      <div class="track-progress">
        <ProgressBar
          :filled="track.filled"
          :limit="track.limit"
          :show-label="true"
          :height="5"
        />
      </div>
    </button>
  </div>
</template>

<style scoped>
.track-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

@media (min-width: 768px) {
  .track-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.track-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
}

.track-name {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
  color: hsl(var(--foreground));
  text-align: left;
  margin: 0;
}

.no-spots-badge {
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 600;
  font-family: inherit;
  padding: 3px 8px;
  border-radius: 999px;
  background: hsl(var(--danger) / 0.15);
  color: hsl(var(--danger));
  border: 1px solid hsl(var(--danger) / 0.3);
  white-space: nowrap;
}

.free-spots {
  flex-shrink: 0;
  font-size: 12px;
  font-weight: 600;
  color: hsl(var(--success));
  white-space: nowrap;
}

.track-description {
  font-size: 13px;
  line-height: 1.5;
  color: hsl(var(--muted));
  margin: 0 0 12px;
  text-align: left;
}

.track-progress {
  margin-top: 12px;
}
</style>
