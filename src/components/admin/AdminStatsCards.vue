<script setup lang="ts">
import { computed } from 'vue'
import { Users, Clock, GitBranch, CheckCircle2 } from 'lucide-vue-next'

const props = defineProps<{
  totalTeams: number
  totalFreeSlots: number
  tracksCount: number
  confirmedTeams: number
}>()

interface StatCard {
  icon: typeof Users
  value: number
  label: string
  accentVar: string
}

const cards = computed<StatCard[]>(() => [
  {
    icon: Users,
    value: props.totalTeams,
    label: 'Всего команд',
    accentVar: '--primary',
  },
  {
    icon: Clock,
    value: props.totalFreeSlots,
    label: 'Свободных мест',
    accentVar: '--warning',
  },
  {
    icon: GitBranch,
    value: props.tracksCount,
    label: 'Треков',
    accentVar: '--foreground',
  },
  {
    icon: CheckCircle2,
    value: props.confirmedTeams,
    label: 'Подтверждено',
    accentVar: '--success',
  },
])
</script>

<template>
  <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
    <div
      v-for="card in cards"
      :key="card.label"
      class="rounded-xl border p-6 flex flex-col gap-4 transition-shadow duration-200 hover:shadow-lg"
      style="background: hsl(var(--surface)); border-color: hsl(var(--border))"
    >
      <!-- Icon -->
      <div
        class="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
        :style="{
          background: `hsl(var(${card.accentVar}) / 0.1)`,
          color: `hsl(var(${card.accentVar}))`,
        }"
      >
        <component :is="card.icon" :size="20" />
      </div>

      <!-- Value + label -->
      <div class="flex flex-col gap-1">
        <span
          class="font-mono font-bold leading-none"
          style="font-size: 32px; color: hsl(var(--foreground))"
        >
          {{ card.value }}
        </span>
        <span
          class="font-body leading-snug"
          style="font-size: 13px; color: hsl(var(--muted))"
        >
          {{ card.label }}
        </span>
      </div>
    </div>
  </div>
</template>
