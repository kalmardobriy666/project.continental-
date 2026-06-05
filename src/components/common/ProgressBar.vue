<script setup lang="ts">
import { computed } from 'vue'
import { getProgressColor } from '@/types'

const props = defineProps<{
  filled: number
  limit: number
  showLabel?: boolean
  height?: number
  animate?: boolean
}>()

const percentage = computed(() => Math.min((props.filled / props.limit) * 100, 100))
const color = computed(() => getProgressColor(props.filled, props.limit))
const isFull = computed(() => props.filled >= props.limit)
</script>

<template>
  <div class="w-full">
    <div
      v-if="showLabel"
      class="flex justify-between items-center mb-1.5"
    >
      <span class="font-mono text-xs" style="color: hsl(var(--muted))">
        {{ filled }} из {{ limit }} мест занято
      </span>
      <span
        class="font-mono text-xs font-medium"
        :style="{ color }"
      >
        {{ Math.round(percentage) }}%
      </span>
    </div>
    <div
      class="w-full rounded-full overflow-hidden"
      :style="{
        height: `${height ?? 4}px`,
        background: 'hsl(var(--surface-raised))',
      }"
    >
      <div
        class="h-full rounded-full transition-all duration-700 ease-out"
        :style="{
          width: `${percentage}%`,
          background: color,
          boxShadow: isFull ? 'none' : `0 0 8px ${color}40`,
        }"
      />
    </div>
  </div>
</template>
