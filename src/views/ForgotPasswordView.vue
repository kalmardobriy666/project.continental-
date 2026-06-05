<script setup lang="ts">
import { shallowRef, computed, onBeforeUnmount, useTemplateRef } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowLeft, Eye, EyeOff, Users, ShieldCheck } from 'lucide-vue-next'
import { authApi } from '@/api/auth'
import OtpInput from '@/components/captain/OtpInput.vue'

type Step = 'role' | 'lookup' | 'otp' | 'newpass' | 'done'
type Role = 'captain' | 'admin'

const step         = shallowRef<Step>('role')
const role         = shallowRef<Role | null>(null)
const loginOrEmail = shallowRef('')
const resolvedLogin = shallowRef('') // логин, полученный с сервера после поиска
const otp          = shallowRef('')
const newPassword  = shallowRef('')
const confirmPass  = shallowRef('')
const showPass     = shallowRef(false)
const isLoading    = shallowRef(false)
const errorMsg     = shallowRef('')

const otpInputRef = useTemplateRef<InstanceType<typeof OtpInput>>('otpInput')

const countdown  = shallowRef(60)
const canResend  = computed(() => countdown.value === 0)
let timer: ReturnType<typeof setInterval> | null = null

const passError = computed(() => {
  if (!newPassword.value) return ''
  if (newPassword.value.length < 6) return 'Минимум 6 символов'
  if (confirmPass.value && newPassword.value !== confirmPass.value) return 'Пароли не совпадают'
  return ''
})
const canSubmitPass = computed(() =>
  newPassword.value.length >= 6 && newPassword.value === confirmPass.value
)

function chooseRole(r: Role) {
  role.value         = r
  errorMsg.value     = ''
  step.value         = 'lookup'
}

function goBack() {
  errorMsg.value = ''
  if (step.value === 'lookup')  step.value = 'role'
  if (step.value === 'otp')     step.value = 'lookup'
  if (step.value === 'newpass') step.value = 'otp'
}

function startCountdown() {
  countdown.value = 60
  if (timer) clearInterval(timer)
  timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0 && timer) { clearInterval(timer); timer = null }
  }, 1000)
}

async function sendOtp() {
  if (!loginOrEmail.value.trim() || !role.value) return
  isLoading.value = true
  errorMsg.value  = ''
  try {
    const res = await authApi.forgotPassword(loginOrEmail.value.trim(), role.value)
    resolvedLogin.value = res.login
    startCountdown()
    step.value = 'otp'
  } catch (e: any) {
    errorMsg.value = e?.message ?? 'Ошибка. Проверьте логин или email.'
  } finally {
    isLoading.value = false
  }
}

function handleOtpComplete(code: string) {
  otp.value      = code
  errorMsg.value = ''
  step.value     = 'newpass'
}

async function resend() {
  if (!canResend.value || !role.value) return
  try {
    const res = await authApi.forgotPassword(loginOrEmail.value.trim(), role.value)
    resolvedLogin.value = res.login
    startCountdown()
  } catch {}
}

async function resetPassword() {
  if (!canSubmitPass.value || !role.value) return
  isLoading.value = true
  errorMsg.value  = ''
  try {
    await authApi.resetPassword(resolvedLogin.value, otp.value, newPassword.value, role.value)
    step.value = 'done'
  } catch (e: any) {
    errorMsg.value = e?.message ?? 'Ошибка при сбросе пароля. Попробуйте заново.'
  } finally {
    isLoading.value = false
  }
}

onBeforeUnmount(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <div class="flex min-h-screen items-center justify-center px-4 py-12" style="background: hsl(var(--background))">
    <div class="w-full max-w-md">

      <!-- Логотип -->
      <div class="mb-8 flex flex-col items-center gap-2">
        <span class="font-heading text-2xl tracking-widest" style="color: hsl(var(--primary))">IT-КУБ</span>
      </div>

      <!-- Шаг 0: выбор роли -->
      <template v-if="step === 'role'">
        <h1 class="font-heading mb-2 text-center text-xl" style="color: hsl(var(--foreground))">
          Восстановление пароля
        </h1>
        <p class="font-body mb-6 text-center text-sm" style="color: hsl(var(--muted))">
          Выберите тип аккаунта
        </p>
        <div class="flex flex-col gap-4">
          <button
            v-for="r in [
              { id: 'captain', label: 'Капитан команды', icon: Users },
              { id: 'admin',   label: 'Администратор',   icon: ShieldCheck },
            ]"
            :key="r.id"
            class="card-glass flex items-center gap-4 p-5 text-left transition-colors hover:border-[hsl(var(--primary)/0.5)]"
            @click="chooseRole(r.id as Role)"
          >
            <div
              class="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg"
              style="background: hsl(var(--primary) / 0.12); color: hsl(var(--primary))"
            >
              <component :is="r.icon" :size="20" />
            </div>
            <p class="font-heading text-sm" style="color: hsl(var(--foreground))">{{ r.label }}</p>
          </button>
        </div>
        <p class="mt-6 text-center font-body text-sm" style="color: hsl(var(--muted))">
          Вспомнили пароль?
          <RouterLink to="/login" style="color: hsl(var(--primary))">Войти</RouterLink>
        </p>
      </template>

      <!-- Шаг 1: логин или email -->
      <template v-else-if="step === 'lookup'">
        <button
          class="mb-6 flex items-center gap-1.5 font-body text-sm transition-colors hover:text-[hsl(var(--foreground))]"
          style="color: hsl(var(--muted))"
          @click="goBack"
        >
          <ArrowLeft :size="14" /> Назад
        </button>

        <div class="card-glass p-6">
          <h1 class="font-heading mb-1 text-lg" style="color: hsl(var(--foreground))">Забыли пароль?</h1>
          <p class="font-body mb-6 text-xs" style="color: hsl(var(--muted))">
            Введите логин или email — отправим код для сброса пароля.
          </p>

          <div class="flex flex-col gap-4">
            <div>
              <label class="font-body mb-1.5 block text-xs" style="color: hsl(var(--muted))">Логин или Email</label>
              <input
                v-model="loginOrEmail"
                type="text"
                placeholder="например: team_alpha или captain@mail.ru"
                class="input-field w-full"
                @keydown.enter="sendOtp"
              />
            </div>

            <p
              v-if="errorMsg"
              class="font-mono rounded-md px-3 py-2 text-xs"
              style="background: hsl(var(--danger) / 0.1); color: hsl(var(--danger))"
            >{{ errorMsg }}</p>

            <button
              class="btn-primary flex items-center justify-center gap-2"
              :disabled="isLoading || !loginOrEmail.trim()"
              @click="sendOtp"
            >
              <span
                v-if="isLoading"
                class="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
              />
              {{ isLoading ? 'Отправка…' : 'Отправить код' }}
            </button>
          </div>
        </div>
      </template>

      <!-- Шаг 2: ввод OTP -->
      <template v-else-if="step === 'otp'">
        <button
          class="mb-6 flex items-center gap-1.5 font-body text-sm transition-colors hover:text-[hsl(var(--foreground))]"
          style="color: hsl(var(--muted))"
          @click="goBack"
        >
          <ArrowLeft :size="14" /> Назад
        </button>

        <div class="card-glass p-6 text-center">
          <h1 class="font-heading mb-2 text-lg" style="color: hsl(var(--foreground))">Введите код</h1>
          <p class="mono-tag mb-6 block text-xs">Код отправлен на ваш email</p>

          <OtpInput ref="otpInput" @complete="handleOtpComplete" />

          <p
            v-if="errorMsg"
            class="font-mono mt-4 rounded-md px-3 py-2 text-xs"
            style="background: hsl(var(--danger) / 0.1); color: hsl(var(--danger))"
          >{{ errorMsg }}</p>

          <div class="mt-6 font-body text-xs" style="color: hsl(var(--muted))">
            <button
              v-if="canResend"
              class="underline underline-offset-2"
              style="color: hsl(var(--primary))"
              @click="resend"
            >
              Отправить повторно
            </button>
            <template v-else>
              Отправить повторно через
              <span class="font-mono" style="color: hsl(var(--foreground))">{{ countdown }}с</span>
            </template>
          </div>
        </div>
      </template>

      <!-- Шаг 3: новый пароль -->
      <template v-else-if="step === 'newpass'">
        <div class="card-glass p-6">
          <h1 class="font-heading mb-1 text-lg" style="color: hsl(var(--foreground))">Новый пароль</h1>
          <p class="font-body mb-6 text-xs" style="color: hsl(var(--muted))">Придумайте новый пароль — минимум 6 символов.</p>

          <div class="flex flex-col gap-4">
            <div>
              <label class="font-body mb-1.5 block text-xs" style="color: hsl(var(--muted))">Новый пароль</label>
              <div class="relative">
                <input
                  v-model="newPassword"
                  :type="showPass ? 'text' : 'password'"
                  placeholder="••••••••"
                  class="input-field w-full pr-10"
                />
                <button
                  type="button"
                  class="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                  style="color: hsl(var(--muted))"
                  @click="showPass = !showPass"
                >
                  <EyeOff v-if="showPass" :size="16" />
                  <Eye v-else :size="16" />
                </button>
              </div>
            </div>

            <div>
              <label class="font-body mb-1.5 block text-xs" style="color: hsl(var(--muted))">Повторите пароль</label>
              <input
                v-model="confirmPass"
                :type="showPass ? 'text' : 'password'"
                placeholder="••••••••"
                class="input-field w-full"
                @keydown.enter="resetPassword"
              />
            </div>

            <p
              v-if="passError"
              class="font-mono rounded-md px-3 py-2 text-xs"
              style="background: hsl(var(--danger) / 0.1); color: hsl(var(--danger))"
            >{{ passError }}</p>

            <p
              v-if="errorMsg"
              class="font-mono rounded-md px-3 py-2 text-xs"
              style="background: hsl(var(--danger) / 0.1); color: hsl(var(--danger))"
            >{{ errorMsg }}</p>

            <button
              class="btn-primary flex items-center justify-center gap-2"
              :disabled="isLoading || !canSubmitPass"
              @click="resetPassword"
            >
              <span
                v-if="isLoading"
                class="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
              />
              {{ isLoading ? 'Сохранение…' : 'Сохранить пароль' }}
            </button>
          </div>
        </div>
      </template>

      <!-- Шаг 4: успех -->
      <template v-else-if="step === 'done'">
        <div class="card-glass flex flex-col items-center gap-4 px-8 py-14 text-center">
          <span class="mono-tag" style="color: hsl(var(--success))">готово</span>
          <h1 class="font-heading text-xl" style="color: hsl(var(--foreground))">Пароль изменён!</h1>
          <p class="font-body text-sm" style="color: hsl(var(--muted))">
            Войдите с новым паролем.
          </p>
          <RouterLink to="/login" class="btn-primary mt-2">Войти →</RouterLink>
        </div>
      </template>

    </div>
  </div>
</template>
