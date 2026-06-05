<script setup lang="ts">
import type { EventTypeFilter } from '@/types'

const props = defineProps<{
  modelValue: EventTypeFilter
}>()

const emit = defineEmits<{
  'update:modelValue': [value: EventTypeFilter]
}>()

interface FilterOption {
  value: EventTypeFilter
  label: string
}

const options: FilterOption[] = [
  { value: 'all', label: 'Все' },
  { value: 'hackathon', label: 'Хакатон' },
  { value: 'competition', label: 'Соревнование' },
  { value: 'workshop', label: 'Воркшоп' },
  { value: 'masterclass', label: 'Мастер-класс' },
]

function select(value: EventTypeFilter) {
  emit('update:modelValue', value)
}
</script>

<template>
  <div class="filter-bar" role="group" aria-label="Фильтр по типу события">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="filter-pill font-mono"
      :class="{ 'is-active': modelValue === option.value }"
      @click="select(option.value)"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.filter-pill {
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.04em;
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid hsl(var(--border));
  background: hsl(var(--surface-raised));
  color: hsl(var(--muted));
  cursor: pointer;
  white-space: nowrap;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    border-color 0.2s ease,
    box-shadow 0.2s ease;
  line-height: 1;
}

/* Inactive hover */
.filter-pill:not(.is-active):hover {
  border-color: hsl(var(--primary) / 0.4);
  color: hsl(var(--foreground));
  box-shadow: 0 0 0 1px hsl(var(--primary) / 0.15), 0 0 8px hsl(var(--primary) / 0.1);
}

/* Active state */
.filter-pill.is-active {
  background: hsl(var(--primary));
  border-color: hsl(var(--primary));
  color: hsl(0 0% 100%);
  box-shadow: 0 0 12px hsl(var(--primary) / 0.3);
}
</style>
