<script setup lang="ts">
import { reactive } from 'vue'
import { CheckCircle2, XCircle } from 'lucide-vue-next'

interface TeamDetailsForm {
  teamName: string
  captainName: string
  email: string
  phone: string
}

const props = defineProps<{
  modelValue: TeamDetailsForm
}>()

const emit = defineEmits<{
  'update:modelValue': [value: TeamDetailsForm]
}>()

type FieldKey = keyof TeamDetailsForm

interface FieldState {
  touched: boolean
  valid: boolean | null
  error: string
}

const fieldState = reactive<Record<FieldKey, FieldState>>({
  teamName: { touched: false, valid: null, error: '' },
  captainName: { touched: false, valid: null, error: '' },
  email: { touched: false, valid: null, error: '' },
  phone: { touched: false, valid: null, error: '' },
})

const PHONE_RE = /^\+7[\s\-]?\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}$/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateField(key: FieldKey, value: string): { valid: boolean; error: string } {
  const v = value.trim()
  switch (key) {
    case 'teamName':
      if (!v) return { valid: false, error: 'Введите название команды' }
      if (v.length < 2) return { valid: false, error: 'Минимум 2 символа' }
      return { valid: true, error: '' }

    case 'captainName':
      if (!v) return { valid: false, error: 'Введите ФИО капитана' }
      if (v.length < 3) return { valid: false, error: 'Минимум 3 символа' }
      return { valid: true, error: '' }

    case 'email':
      if (!v) return { valid: false, error: 'Введите email' }
      if (!EMAIL_RE.test(v)) return { valid: false, error: 'Некорректный формат email' }
      return { valid: true, error: '' }

    case 'phone':
      if (!v) return { valid: false, error: 'Введите телефон' }
      if (!PHONE_RE.test(v)) return { valid: false, error: 'Формат: +7 (XXX) XXX-XX-XX' }
      return { valid: true, error: '' }

    default:
      return { valid: true, error: '' }
  }
}

function onInput(key: FieldKey, event: Event): void {
  const value = (event.target as HTMLInputElement).value
  emit('update:modelValue', { ...props.modelValue, [key]: value })

  if (fieldState[key].touched) {
    const result = validateField(key, value)
    fieldState[key].valid = result.valid
    fieldState[key].error = result.error
  }
}

function onBlur(key: FieldKey): void {
  fieldState[key].touched = true
  const result = validateField(key, props.modelValue[key])
  fieldState[key].valid = result.valid
  fieldState[key].error = result.error
}

function inputClass(key: FieldKey): string {
  const base = 'input-field'
  if (!fieldState[key].touched || fieldState[key].valid === null) return base
  return fieldState[key].valid ? `${base} is-valid` : `${base} is-error`
}
</script>

<template>
  <div class="team-details-form">
    <!-- Название команды -->
    <div class="field-group">
      <label class="field-label font-body" for="teamName">
        Название команды
        <span class="field-required">*</span>
      </label>
      <div class="input-wrapper">
        <input
          id="teamName"
          :class="inputClass('teamName')"
          :value="modelValue.teamName"
          type="text"
          placeholder="Название вашей команды"
          autocomplete="off"
          @input="onInput('teamName', $event)"
          @blur="onBlur('teamName')"
        />
        <CheckCircle2
          v-if="fieldState.teamName.valid === true"
          class="field-icon field-icon-valid"
          :size="18"
        />
        <XCircle
          v-else-if="fieldState.teamName.valid === false"
          class="field-icon field-icon-error"
          :size="18"
        />
      </div>
      <p v-if="fieldState.teamName.valid === false" class="field-error font-body">
        {{ fieldState.teamName.error }}
      </p>
    </div>

    <!-- ФИО капитана -->
    <div class="field-group">
      <label class="field-label font-body" for="captainName">
        ФИО капитана
        <span class="field-required">*</span>
      </label>
      <div class="input-wrapper">
        <input
          id="captainName"
          :class="inputClass('captainName')"
          :value="modelValue.captainName"
          type="text"
          placeholder="Фамилия Имя Отчество"
          autocomplete="name"
          @input="onInput('captainName', $event)"
          @blur="onBlur('captainName')"
        />
        <CheckCircle2
          v-if="fieldState.captainName.valid === true"
          class="field-icon field-icon-valid"
          :size="18"
        />
        <XCircle
          v-else-if="fieldState.captainName.valid === false"
          class="field-icon field-icon-error"
          :size="18"
        />
      </div>
      <p v-if="fieldState.captainName.valid === false" class="field-error font-body">
        {{ fieldState.captainName.error }}
      </p>
    </div>

    <!-- Email капитана -->
    <div class="field-group">
      <label class="field-label font-body" for="email">
        Email капитана
        <span class="field-required">*</span>
      </label>
      <div class="input-wrapper">
        <input
          id="email"
          :class="inputClass('email')"
          :value="modelValue.email"
          type="email"
          placeholder="captain@example.com"
          autocomplete="email"
          @input="onInput('email', $event)"
          @blur="onBlur('email')"
        />
        <CheckCircle2
          v-if="fieldState.email.valid === true"
          class="field-icon field-icon-valid"
          :size="18"
        />
        <XCircle
          v-else-if="fieldState.email.valid === false"
          class="field-icon field-icon-error"
          :size="18"
        />
      </div>
      <p v-if="fieldState.email.valid === false" class="field-error font-body">
        {{ fieldState.email.error }}
      </p>
    </div>

    <!-- Телефон -->
    <div class="field-group">
      <label class="field-label font-body" for="phone">
        Телефон
        <span class="field-required">*</span>
      </label>
      <div class="input-wrapper">
        <input
          id="phone"
          :class="inputClass('phone')"
          :value="modelValue.phone"
          type="tel"
          placeholder="+7 (XXX) XXX-XX-XX"
          autocomplete="tel"
          @input="onInput('phone', $event)"
          @blur="onBlur('phone')"
        />
        <CheckCircle2
          v-if="fieldState.phone.valid === true"
          class="field-icon field-icon-valid"
          :size="18"
        />
        <XCircle
          v-else-if="fieldState.phone.valid === false"
          class="field-icon field-icon-error"
          :size="18"
        />
      </div>
      <p v-if="fieldState.phone.valid === false" class="field-error font-body">
        {{ fieldState.phone.error }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.team-details-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-size: 13px;
  font-weight: 500;
  color: hsl(var(--foreground));
  display: flex;
  align-items: center;
  gap: 3px;
}

.field-required {
  color: hsl(var(--danger));
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-wrapper :deep(.input-field) {
  padding-right: 40px;
  width: 100%;
}

.input-wrapper :deep(.input-field.is-valid) {
  border-color: hsl(var(--success));
  box-shadow: 0 0 0 3px hsl(var(--success) / 0.12);
}

.input-wrapper :deep(.input-field.is-error) {
  border-color: hsl(var(--danger));
  box-shadow: 0 0 0 3px hsl(var(--danger) / 0.12);
}

.field-icon {
  position: absolute;
  right: 12px;
  pointer-events: none;
  flex-shrink: 0;
}

.field-icon-valid {
  color: hsl(var(--success));
}

.field-icon-error {
  color: hsl(var(--danger));
}

.field-error {
  font-size: 12px;
  color: hsl(var(--danger));
  margin: 0;
  display: flex;
  align-items: center;
  gap: 4px;
}
</style>
