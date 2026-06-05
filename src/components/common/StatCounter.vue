<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useScrollReveal } from '@/composables/useScrollReveal'
import { useCountUp } from '@/composables/useCountUp'

const props = defineProps<{
  value: number
  label: string
  suffix?: string
  prefix?: string
  duration?: number
}>()

const { el, isVisible } = useScrollReveal(0.2)
const { current, start } = useCountUp(props.value, props.duration ?? 1800, false)

watch(isVisible, (visible) => {
  if (visible) start()
})
</script>

<template>
  <div ref="el" class="flex flex-col items-center text-center">
    <div class="flex items-baseline gap-0.5">
      <span
        v-if="prefix"
        class="font-mono text-xl font-medium"
        style="color: hsl(var(--primary))"
      >{{ prefix }}</span>
      <span
        class="font-mono text-3xl md:text-4xl font-medium"
        style="
          color: hsl(var(--primary));
          text-shadow: 0 0 20px hsl(var(--primary) / 0.4);
        "
      >
        {{ current }}
      </span>
      <span
        v-if="suffix"
        class="font-mono text-xl font-medium"
        style="color: hsl(var(--primary))"
      >{{ suffix }}</span>
    </div>
    <p class="font-body text-xs mt-1.5" style="color: hsl(var(--muted))">{{ label }}</p>
  </div>
</template>
