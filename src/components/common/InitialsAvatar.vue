<script setup lang="ts">
import { computed } from 'vue'
import { getInitials } from '@/lib/utils'

const props = defineProps<{
  name: string
  size?: 'xs' | 'sm' | 'md' | 'lg'
}>()

const initials = computed(() => getInitials(props.name))

const sizeStyles = computed(() => {
  switch (props.size) {
    case 'xs':
      return { width: '28px', height: '28px', fontSize: '11px' }
    case 'sm':
      return { width: '34px', height: '34px', fontSize: '13px' }
    case 'lg':
      return { width: '56px', height: '56px', fontSize: '20px' }
    default: // md
      return { width: '42px', height: '42px', fontSize: '16px' }
  }
})

// Детерминированный цвет по имени
const bgColor = computed(() => {
  const colors = [
    'hsl(211 92% 56% / 0.2)',
    'hsl(142 68% 46% / 0.2)',
    'hsl(270 70% 60% / 0.2)',
    'hsl(36 92% 54% / 0.2)',
    'hsl(330 70% 60% / 0.2)',
  ]
  const idx = props.name.charCodeAt(0) % colors.length
  return colors[idx]
})

const textColor = computed(() => {
  const colors = [
    'hsl(var(--primary))',
    'hsl(var(--success))',
    'hsl(270 70% 75%)',
    'hsl(var(--warning))',
    'hsl(330 70% 75%)',
  ]
  const idx = props.name.charCodeAt(0) % colors.length
  return colors[idx]
})
</script>

<template>
  <div
    class="flex items-center justify-center rounded-full shrink-0 font-mono font-medium select-none"
    :style="{
      ...sizeStyles,
      background: bgColor,
      color: textColor,
      border: `1px solid ${textColor}30`,
    }"
  >
    {{ initials }}
  </div>
</template>
