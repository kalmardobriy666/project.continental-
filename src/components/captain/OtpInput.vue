<script setup lang="ts">
import { ref, computed, nextTick, useTemplateRef } from 'vue'

const props = withDefaults(
  defineProps<{
    length?: number
  }>(),
  { length: 6 },
)

const emit = defineEmits<{
  complete: [otp: string]
  change: [otp: string]
}>()

const digits = ref<string[]>(Array(props.length).fill(''))
const isShaking = ref(false)

const inputRefs = useTemplateRef<HTMLInputElement[]>('inputs')

const currentOtp = computed(() => digits.value.join(''))

function focusAt(index: number) {
  nextTick(() => {
    inputRefs.value?.[index]?.focus()
  })
}

function emitChange() {
  emit('change', currentOtp.value)
  if (digits.value.every((d) => d !== '')) {
    emit('complete', currentOtp.value)
  }
}

function onInput(index: number, event: Event) {
  const target = event.target as HTMLInputElement
  const raw = target.value

  // Берём только последний символ (вставка обрабатывается через onPaste)
  const char = raw.slice(-1).replace(/\D/, '')

  if (!char) {
    digits.value[index] = ''
    target.value = ''
    return
  }

  digits.value[index] = char
  target.value = char

  emitChange()

  if (index < props.length - 1) {
    focusAt(index + 1)
  }
}

function onKeydown(index: number, event: KeyboardEvent) {
  if (event.key === 'Backspace') {
    if (digits.value[index]) {
      digits.value[index] = ''
      ;(event.target as HTMLInputElement).value = ''
      emitChange()
    } else if (index > 0) {
      digits.value[index - 1] = ''
      focusAt(index - 1)
      emitChange()
    }
    event.preventDefault()
  } else if (event.key === 'ArrowLeft' && index > 0) {
    focusAt(index - 1)
  } else if (event.key === 'ArrowRight' && index < props.length - 1) {
    focusAt(index + 1)
  }
}

function onPaste(event: ClipboardEvent) {
  event.preventDefault()
  const text = event.clipboardData?.getData('text') ?? ''
  const chars = text.replace(/\D/g, '').slice(0, props.length).split('')

  chars.forEach((char, i) => {
    digits.value[i] = char
  })

  emitChange()

  const nextEmpty = digits.value.findIndex((d) => d === '')
  focusAt(nextEmpty === -1 ? props.length - 1 : nextEmpty)
}

function onFocus(event: FocusEvent) {
  ;(event.target as HTMLInputElement).select()
}

function shake() {
  isShaking.value = true
  setTimeout(() => {
    isShaking.value = false
  }, 600)
}

defineExpose({ shake })
</script>

<template>
  <div
    class="otp-root flex items-center gap-3 justify-center"
    :class="{ 'animate-shake': isShaking }"
  >
    <input
      v-for="(_, index) in digits"
      ref="inputs"
      :key="index"
      type="text"
      inputmode="numeric"
      maxlength="1"
      :value="digits[index]"
      class="otp-box font-mono text-center rounded-lg border outline-none transition-all duration-150 select-none"
      :class="digits[index] ? 'otp-box--filled' : ''"
      autocomplete="one-time-code"
      @input="onInput(index, $event)"
      @keydown="onKeydown(index, $event)"
      @paste="onPaste"
      @focus="onFocus"
    />
  </div>
</template>

<style scoped>
.otp-box {
  width: 56px;
  height: 56px;
  font-size: 24px;
  font-family: 'JetBrains Mono', monospace;
  background: hsl(var(--surface-raised));
  border-color: hsl(var(--border));
  color: hsl(var(--foreground));
  caret-color: hsl(var(--primary));
}

.otp-box:focus {
  border-color: hsl(var(--primary));
  box-shadow: 0 0 0 2px hsl(var(--primary) / 0.2);
}

.otp-box--filled {
  border-color: hsl(var(--primary) / 0.5);
  color: hsl(var(--primary));
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  15%       { transform: translateX(-6px); }
  30%       { transform: translateX(6px); }
  45%       { transform: translateX(-5px); }
  60%       { transform: translateX(5px); }
  75%       { transform: translateX(-3px); }
  90%       { transform: translateX(3px); }
}

.animate-shake {
  animation: shake 0.6s ease-in-out;
}
</style>
