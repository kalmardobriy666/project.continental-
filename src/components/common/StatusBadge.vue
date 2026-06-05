<script setup lang="ts">
import { computed } from 'vue'
import type { EventStatus, TeamStatus, TrackStatus } from '@/types'

type AnyStatus = EventStatus | TeamStatus | TrackStatus

const props = defineProps<{
  status: AnyStatus
  size?: 'sm' | 'md'
}>()

interface BadgeConfig {
  label: string
  color: string
  bg: string
  dot?: boolean
  pulse?: boolean
  glow?: string
}

const config = computed<BadgeConfig>(() => {
  switch (props.status) {
    case 'open':
      return {
        label: 'Регистрация открыта',
        color: 'hsl(var(--success))',
        bg: 'hsl(var(--success) / 0.12)',
        dot: true,
        glow: '0 0 10px hsl(var(--success) / 0.3)',
      }
    case 'few_spots':
      return {
        label: 'Мало мест',
        color: 'hsl(var(--warning))',
        bg: 'hsl(var(--warning) / 0.12)',
        dot: true,
        pulse: true,
      }
    case 'closed':
      return {
        label: 'Закрыта',
        color: 'hsl(var(--muted))',
        bg: 'hsl(var(--surface-raised))',
      }
    case 'upcoming':
      return {
        label: 'Скоро',
        color: 'hsl(var(--primary))',
        bg: 'hsl(var(--primary) / 0.1)',
        dot: true,
      }
    case 'full':
      return {
        label: 'Мест нет',
        color: 'hsl(var(--danger))',
        bg: 'hsl(var(--danger) / 0.12)',
      }
    case 'pending':
      return {
        label: 'На проверке',
        color: 'hsl(var(--warning))',
        bg: 'hsl(var(--warning) / 0.12)',
        dot: true,
      }
    case 'confirmed':
      return {
        label: 'Подтверждена',
        color: 'hsl(var(--success))',
        bg: 'hsl(var(--success) / 0.12)',
        glow: '0 0 10px hsl(var(--success) / 0.2)',
      }
    case 'rejected':
      return {
        label: 'Отклонена',
        color: 'hsl(var(--danger))',
        bg: 'hsl(var(--danger) / 0.12)',
      }
    default:
      return { label: String(props.status), color: 'hsl(var(--muted))', bg: 'hsl(var(--surface-raised))' }
  }
})

const sizeClass = computed(() =>
  props.size === 'sm' ? 'text-[10px] px-2 py-0.5' : 'text-[11px] px-2.5 py-1',
)
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full font-mono font-medium whitespace-nowrap"
    :class="sizeClass"
    :style="{
      color: config.color,
      background: config.bg,
      boxShadow: config.glow ?? 'none',
    }"
  >
    <span
      v-if="config.dot"
      class="rounded-full shrink-0"
      :class="config.pulse ? 'animate-pulse' : ''"
      :style="{
        width: '6px',
        height: '6px',
        background: config.color,
      }"
    />
    {{ config.label }}
  </span>
</template>
