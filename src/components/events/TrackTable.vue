<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import type { Track } from '@/types'
import StatusBadge from '@/components/common/StatusBadge.vue'
import ProgressBar from '@/components/common/ProgressBar.vue'

const props = defineProps<{
  tracks: Track[]
  showRegisterLink?: boolean
  eventSlug?: string
}>()

const hasRegisterLink = computed(
  () => props.showRegisterLink && Boolean(props.eventSlug),
)

function freeSpots(track: Track): number {
  return Math.max(track.limit - track.filled, 0)
}

function isFull(track: Track): boolean {
  return track.filled >= track.limit
}
</script>

<template>
  <div class="table-wrapper">
    <table class="data-table">
      <thead>
        <tr>
          <th class="font-mono col-track">Трек</th>
          <th class="font-mono col-num">Лимит</th>
          <th class="font-mono col-filled">Занято</th>
          <th class="font-mono col-num">Свободно</th>
          <th class="font-mono col-status">Статус</th>
          <th v-if="hasRegisterLink" class="font-mono col-action" />
        </tr>
      </thead>
      <tbody>
        <tr v-for="track in tracks" :key="track.id" class="track-row">
          <!-- Track name -->
          <td class="track-name font-body">{{ track.name }}</td>

          <!-- Limit -->
          <td class="track-num font-mono">{{ track.limit }}</td>

          <!-- Filled — with inline mini progress bar -->
          <td class="track-filled">
            <div class="filled-cell">
              <span class="font-mono filled-count">{{ track.filled }}</span>
              <div class="mini-bar">
                <ProgressBar
                  :filled="track.filled"
                  :limit="track.limit"
                  :show-label="false"
                  :height="4"
                />
              </div>
            </div>
          </td>

          <!-- Free spots -->
          <td class="track-num font-mono" :class="{ 'spots-zero': isFull(track) }">
            {{ freeSpots(track) }}
          </td>

          <!-- Status badge -->
          <td class="track-status">
            <StatusBadge :status="track.status" size="sm" />
          </td>

          <!-- Register link -->
          <td v-if="hasRegisterLink" class="track-action">
            <RouterLink
              v-if="!isFull(track)"
              :to="`/events/${eventSlug}/register?track=${track.id}`"
              class="register-link font-mono"
            >
              Записаться
            </RouterLink>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
/* Scrollable wrapper for narrow viewports */
.table-wrapper {
  width: 100%;
  overflow-x: auto;
  border-radius: 10px;
  border: 1px solid hsl(var(--border));
}

/* Base table */
.data-table {
  width: 100%;
  border-collapse: collapse;
  background: hsl(var(--surface));
}

/* Header */
.data-table thead tr {
  background: hsl(var(--surface-raised));
}

.data-table th {
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: hsl(var(--muted));
  padding: 11px 16px;
  text-align: left;
  border-bottom: 1px solid hsl(var(--border));
  white-space: nowrap;
}

/* Body rows */
.data-table tbody tr {
  border-bottom: 1px solid hsl(var(--border) / 0.5);
  transition: background 0.15s ease;
}

.data-table tbody tr:last-child {
  border-bottom: none;
}

.data-table tbody tr:hover {
  background: hsl(var(--surface-raised) / 0.5);
}

/* Common cell padding */
.data-table td {
  padding: 13px 16px;
  vertical-align: middle;
}

/* Column widths */
.col-track   { width: 40%; }
.col-num     { width: 10%; }
.col-filled  { width: 22%; }
.col-status  { width: 16%; }
.col-action  { width: 12%; }

/* Track name cell */
.track-name {
  font-size: 14px;
  color: hsl(var(--foreground));
  font-weight: 500;
}

/* Numeric cells */
.track-num {
  font-size: 13px;
  color: hsl(var(--foreground));
  text-align: right;
}

.spots-zero {
  color: hsl(var(--muted));
}

/* Filled cell — count + mini progress bar side by side */
.filled-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.filled-count {
  font-size: 13px;
  color: hsl(var(--foreground));
  min-width: 24px;
  text-align: right;
  flex-shrink: 0;
}

.mini-bar {
  flex: 1;
  min-width: 64px;
}

/* Status cell */
.track-status {
  white-space: nowrap;
}

/* Register link */
.track-action {
  text-align: right;
  white-space: nowrap;
}

.register-link {
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.03em;
  color: hsl(var(--primary));
  text-decoration: none;
  padding: 4px 10px;
  border: 1px solid hsl(var(--primary) / 0.3);
  border-radius: 6px;
  transition:
    background 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease;
}

.register-link:hover {
  background: hsl(var(--primary) / 0.1);
  border-color: hsl(var(--primary) / 0.6);
  color: hsl(var(--primary));
}
</style>
