<script setup lang="ts">
import { KeyRound } from 'lucide-vue-next'

const props = defineProps<{
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

function onInput(e: Event) {
  const val = (e.target as HTMLInputElement).value.toUpperCase().replace(/[^A-Z0-9]/g, '')
  emit('update:modelValue', val)
}
</script>

<template>
  <div class="flex flex-col gap-5">
    <div class="flex items-start gap-4 rounded-xl border p-4"
      style="background: hsl(var(--primary) / 0.05); border-color: hsl(var(--primary) / 0.2)">
      <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
        style="background: hsl(var(--primary) / 0.12); color: hsl(var(--primary))">
        <KeyRound :size="20" />
      </div>
      <div>
        <p class="font-heading text-sm font-semibold" style="color: hsl(var(--foreground))">
          Код приглашения
        </p>
        <p class="font-body mt-0.5 text-xs" style="color: hsl(var(--muted))">
          Код выдаётся организаторами мероприятия. Без него регистрация невозможна.
        </p>
      </div>
    </div>

    <div>
      <label class="font-body mb-2 block text-sm font-medium" style="color: hsl(var(--foreground))">
        Введите код <span style="color: hsl(var(--danger))">*</span>
      </label>
      <input
        :value="modelValue"
        type="text"
        placeholder="XXXXXXXX"
        maxlength="20"
        class="input-field w-full font-mono text-center text-lg tracking-[0.25em] uppercase"
        autocomplete="off"
        spellcheck="false"
        @input="onInput"
      />
      <p class="font-body mt-1.5 text-xs" style="color: hsl(var(--muted))">
        Только латинские буквы и цифры, без пробелов
      </p>
    </div>
  </div>
</template>
