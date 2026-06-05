<script setup lang="ts">
import { computed } from 'vue'
import type { Team } from '@/types'
import { TEAM_STATUS_LABELS, formatDate } from '@/types'
import StatusBadge from '@/components/common/StatusBadge.vue'

const props = defineProps<{
  team: Team
}>()

const emit = defineEmits<{
  edit: []
  changeTrack: []
}>()

interface InfoCard {
  label: string
  value: string
  isStatus?: boolean
}

const infoCards = computed<InfoCard[]>(() => [
  { label: 'Событие',         value: props.team.eventName },
  { label: 'Трек',            value: props.team.trackName },
  { label: 'Статус заявки',   value: TEAM_STATUS_LABELS[props.team.status], isStatus: true },
  { label: 'Капитан',         value: props.team.captainName },
  { label: 'Email',           value: props.team.email },
  { label: 'Телефон',         value: props.team.phone },
  { label: 'Дата регистрации', value: formatDate(props.team.registeredAt) },
])
</script>

<template>
  <div class="card-glass rounded-2xl p-6 flex flex-col gap-6">
    <!-- Header -->
    <div class="flex items-start gap-3">
      <div class="flex-1 min-w-0">
        <h2 class="font-heading text-lg font-bold text-white truncate">
          {{ team.name }}
        </h2>
        <p class="font-mono text-xs mt-0.5" style="color: hsl(var(--muted))">
          ID: {{ team.id }}
        </p>
      </div>
    </div>

    <!-- Info grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div
        v-for="card in infoCards"
        :key="card.label"
        class="rounded-xl p-5 flex flex-col gap-2"
        style="background: hsl(var(--surface-raised)); border: 1px solid hsl(var(--border))"
      >
        <span class="mono-tag">{{ card.label }}</span>

        <StatusBadge
          v-if="card.isStatus"
          :status="team.status"
        />
        <span
          v-else
          class="font-body font-medium text-sm leading-snug"
          style="color: hsl(var(--foreground))"
        >
          {{ card.value }}
        </span>
      </div>
    </div>

    <!-- Actions -->
    <div class="flex items-center gap-3 pt-2 border-t" style="border-color: hsl(var(--border))">
      <button class="btn-ghost text-sm" @click="emit('edit')">
        Редактировать
      </button>
      <button class="btn-ghost text-sm" @click="emit('changeTrack')">
        Сменить трек
      </button>
    </div>
  </div>
</template>
