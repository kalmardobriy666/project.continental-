<script setup lang="ts">
import { onBeforeUnmount, shallowRef, useTemplateRef, computed } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { Eye, EyeOff, Users, ShieldCheck, ArrowLeft } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import OtpInput from '@/components/captain/OtpInput.vue'

type Step = 'select' | 'credentials' | 'otp' | 'done'
type Role = 'captain' | 'admin'

const router = useRouter()
const auth   = useAuthStore()

// --- Состояние ---
const step         = shallowRef<Step>('select')
const role         = shallowRef<Role | null>(null)
const login        = shallowRef('')
const password     = shallowRef('')
const showPassword = shallowRef(false)
const errorMessage = shallowRef('')
const isLoading    = shallowRef(false)

const otpInputRef = useTemplateRef<InstanceType<typeof OtpInput>>('otpInput')
const countdown   = shallowRef(60)
const canResend   = computed(() => countdown.value === 0)
let countdownTimer: ReturnType<typeof setInterval> | null = null

// --- Выбор роли ---
function chooseRole(chosen: Role) {
  role.value         = chosen
  errorMessage.value = ''
  step.value         = 'credentials'
}

// --- Учётные данные ---
function goBack() {
  errorMessage.value = ''
  if (step.value === 'credentials') step.value = 'select'
  else if (step.value === 'otp')    step.value = 'credentials'
}

async function handleLogin() {
  if (!role.value) return
  errorMessage.value = ''
  isLoading.value    = true

  try {
    if (role.value === 'admin') {
      // Возвращает true если нужен OTP, false — вошли сразу (dev-режим)
      const needsOtp = await auth.loginAsAdmin(login.value, password.value)
      if (needsOtp) {
        startCountdown()
        step.value = 'otp'
      } else {
        step.value = 'done'
        router.push('/admin')
      }
    } else {
      // Бросит ошибку при неверных данных — catch поймает
      await auth.loginAsCaptain(login.value, password.value)
      startCountdown()
      step.value = 'otp'
    }
  } catch (e: any) {
    errorMessage.value = e?.message ?? 'Неверный логин или пароль'
  } finally {
    isLoading.value = false
  }
}

// --- OTP ---
function startCountdown() {
  countdown.value = 60
  if (countdownTimer) clearInterval(countdownTimer)
  countdownTimer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0 && countdownTimer) {
      clearInterval(countdownTimer)
      countdownTimer = null
    }
  }, 1000)
}

async function handleOtpComplete(otp: string) {
  errorMessage.value = ''
  isLoading.value    = true
  try {
    if (role.value === 'admin') {
      await auth.confirmAdminOtp(login.value, otp)
      step.value = 'done'
      router.push('/admin')
    } else {
      await auth.confirmOtp(login.value, otp)
      step.value = 'done'
      router.push('/cabinet')
    }
  } catch (e: any) {
    errorMessage.value = e?.message ?? 'Неверный код подтверждения'
    otpInputRef.value?.shake()
  } finally {
    isLoading.value = false
  }
}

function resendCode() {
  if (!canResend.value) return
  if (role.value === 'admin') {
    auth.loginAsAdmin(login.value, password.value).catch(() => {})
  } else {
    auth.loginAsCaptain(login.value, password.value).catch(() => {})
  }
  startCountdown()
}

onBeforeUnmount(() => {
  if (countdownTimer) clearInterval(countdownTimer)
})

// --- Роли ---
const roles = [
  {
    id:          'captain' as Role,
    label:       'Капитан команды',
    description: 'Управление заявкой, составом и информацией команды',
    icon:        Users,
  },
  {
    id:          'admin' as Role,
    label:       'Администратор',
    description: 'Полный доступ к событиям, командам и настройкам платформы',
    icon:        ShieldCheck,
  },
]
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-[hsl(var(--background))] px-4 py-12">
    <div class="w-full max-w-md">

      <!-- Логотип -->
      <div class="mb-8 flex flex-col items-center gap-2">
        <span class="font-heading text-2xl tracking-widest text-[hsl(var(--primary))]">IT-КУБ</span>
      </div>

      <template v-if="step === 'select'">
        <h1 class="font-heading mb-6 text-center text-xl text-[hsl(var(--foreground))]">
          Выберите роль
        </h1>
        <div class="flex flex-col gap-4">
          <button
            v-for="r in roles"
            :key="r.id"
            class="card-glass group flex cursor-pointer items-start gap-4 p-5 text-left transition-colors duration-200 hover:border-[hsl(var(--primary)/0.5)]"
            @click="chooseRole(r.id)"
          >
            <div class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--primary)/0.12)] text-[hsl(var(--primary))]">
              <component :is="r.icon" :size="20" />
            </div>
            <div>
              <p class="font-heading text-sm text-[hsl(var(--foreground))]">{{ r.label }}</p>
              <p class="font-body mt-0.5 text-xs text-[hsl(var(--muted))]">{{ r.description }}</p>
            </div>
          </button>
        </div>
      </template>

      <template v-else-if="step === 'credentials'">
        <button
          class="mb-6 flex items-center gap-1.5 font-body text-sm text-[hsl(var(--muted))] transition-colors hover:text-[hsl(var(--foreground))]"
          @click="goBack"
        >
          <ArrowLeft :size="14" />
          Назад
        </button>

        <div class="card-glass p-6">
          <h1 class="font-heading mb-1 text-lg text-[hsl(var(--foreground))]">
            {{ role === 'admin' ? 'Вход для администратора' : 'Вход для капитана' }}
          </h1>
          <p class="font-body mb-6 text-xs text-[hsl(var(--muted))]">
            Введите ваши учётные данные
          </p>

          <div class="flex flex-col gap-4">
            <div>
              <label class="font-body mb-1.5 block text-xs text-[hsl(var(--muted))]">Логин</label>
              <input
                v-model="login"
                type="text"
                autocomplete="username"
                placeholder="логин"
                class="input-field w-full"
                @keydown.enter="handleLogin"
              />
            </div>

            <div>
              <label class="font-body mb-1.5 block text-xs text-[hsl(var(--muted))]">Пароль</label>
              <div class="relative">
                <input
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  autocomplete="current-password"
                  placeholder="••••••••"
                  class="input-field w-full pr-10"
                  @keydown.enter="handleLogin"
                />
                <button
                  type="button"
                  class="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted))] transition-colors hover:text-[hsl(var(--foreground))]"
                  @click="showPassword = !showPassword"
                >
                  <EyeOff v-if="showPassword" :size="16" />
                  <Eye v-else :size="16" />
                </button>
              </div>
            </div>

            <!-- Ошибка -->
            <p
              v-if="errorMessage"
              class="font-mono rounded-md bg-[hsl(var(--danger)/0.1)] px-3 py-2 text-xs text-[hsl(var(--danger))]"
            >
              {{ errorMessage }}
            </p>

            <button
              class="btn-primary flex items-center justify-center gap-2"
              :disabled="isLoading || !login || !password"
              @click="handleLogin"
            >
              <span
                v-if="isLoading"
                class="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
              />
              {{ isLoading ? 'Входим…' : 'Войти' }}
            </button>

            <RouterLink
              to="/forgot-password"
              class="block text-center font-body text-xs transition-colors"
              style="color: hsl(var(--muted))"
            >
              Забыли пароль?
            </RouterLink>
          </div>
        </div>
      </template>

      <template v-else-if="step === 'otp'">
        <button
          class="mb-6 flex items-center gap-1.5 font-body text-sm text-[hsl(var(--muted))] transition-colors hover:text-[hsl(var(--foreground))]"
          @click="goBack"
        >
          <ArrowLeft :size="14" />
          Назад
        </button>

        <div class="card-glass p-6 text-center">
          <h1 class="font-heading mb-2 text-lg text-[hsl(var(--foreground))]">Введите код</h1>
          <p class="mono-tag mb-6 block text-xs">Код отправлен на ваш email</p>

          <OtpInput
            ref="otpInput"
            :disabled="isLoading"
            @complete="handleOtpComplete"
          />

          <!-- Ошибка -->
          <p
            v-if="errorMessage"
            class="font-mono mt-4 rounded-md bg-[hsl(var(--danger)/0.1)] px-3 py-2 text-xs text-[hsl(var(--danger))]"
          >
            {{ errorMessage }}
          </p>

          <!-- Обратный отсчёт / повторная отправка -->
          <div class="mt-6 font-body text-xs text-[hsl(var(--muted))]">
            <template v-if="canResend">
              <button
                class="text-[hsl(var(--primary))] underline underline-offset-2 transition-opacity hover:opacity-80"
                @click="resendCode"
              >
                Отправить повторно
              </button>
            </template>
            <template v-else>
              Отправить повторно через
              <span class="font-mono text-[hsl(var(--foreground))]">{{ countdown }}с</span>
            </template>
          </div>
        </div>
      </template>

    </div>
  </div>
</template>
