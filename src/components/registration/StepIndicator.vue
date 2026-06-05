<script setup lang="ts">
import { computed } from 'vue'
import { Check } from 'lucide-vue-next'

const props = defineProps<{
  currentStep: 1 | 2 | 3 | 4
}>()

interface Step {
  number: string
  label: string
  index: 1 | 2 | 3 | 4
}

const steps: Step[] = [
  { number: '01', label: 'Трек',         index: 1 },
  { number: '02', label: 'Данные',       index: 2 },
  { number: '03', label: 'Email',        index: 3 },
  { number: '04', label: 'Код',          index: 4 },
]

function isCompleted(step: Step): boolean {
  return step.index < props.currentStep
}

function isActive(step: Step): boolean {
  return step.index === props.currentStep
}

function isFuture(step: Step): boolean {
  return step.index > props.currentStep
}

const stepStateClass = computed(() => (step: Step) => {
  if (isCompleted(step)) return 'step-completed'
  if (isActive(step))    return 'step-active'
  return 'step-future'
})
</script>

<template>
  <div class="step-indicator">
    <template v-for="(step, i) in steps" :key="step.index">
      <div class="step-item">
        <div
          class="step-circle"
          :class="stepStateClass(step)"
        >
          <Check
            v-if="isCompleted(step)"
            :size="16"
            class="step-check-icon"
          />
          <span
            v-else
            class="step-number font-mono"
          >
            {{ step.number }}
          </span>
        </div>
        <span
          class="step-label font-body"
          :class="stepStateClass(step)"
        >
          {{ step.label }}
        </span>
      </div>

      <div
        v-if="i < steps.length - 1"
        class="step-connector"
        :class="{ 'step-connector-done': step.index < currentStep }"
      />
    </template>
  </div>
</template>

<style scoped>
.step-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0;
  width: 100%;
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.step-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid;
  transition: all 0.3s ease;
}

.step-circle.step-completed {
  background: hsl(var(--success));
  border-color: hsl(var(--success));
  color: hsl(var(--background));
}

.step-circle.step-active {
  background: hsl(var(--primary) / 0.15);
  border-color: hsl(var(--primary));
  color: hsl(var(--primary));
  box-shadow: 0 0 0 4px hsl(var(--primary) / 0.12);
}

.step-circle.step-future {
  background: transparent;
  border-color: hsl(var(--border));
  color: hsl(var(--muted));
}

.step-check-icon {
  flex-shrink: 0;
}

.step-number {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.step-label {
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  transition: color 0.3s ease;
}

.step-label.step-completed {
  color: hsl(var(--success));
}

.step-label.step-active {
  color: hsl(var(--foreground));
  font-weight: 600;
}

.step-label.step-future {
  color: hsl(var(--muted));
}

.step-connector {
  flex: 1;
  height: 2px;
  background: hsl(var(--border));
  margin-bottom: 20px;
  transition: background 0.3s ease;
  min-width: 24px;
  max-width: 80px;
}

.step-connector-done {
  background: hsl(var(--success));
}
</style>
