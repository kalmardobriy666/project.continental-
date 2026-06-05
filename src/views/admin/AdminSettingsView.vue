<script setup lang="ts">
import { shallowRef, useTemplateRef } from 'vue'
import { Eye, EyeOff, Save } from 'lucide-vue-next'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import OtpInput from '@/components/captain/OtpInput.vue'
import { adminsApi } from '@/api/admins'
import { authApi } from '@/api/auth'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()

// ── Смена пароля ───────────────────────────────────────────────────
type PassMode = 'form' | 'otp' | 'done'
const passMode    = shallowRef<PassMode>('form')
const showOldPass = shallowRef(false)
const showNewPass = shallowRef(false)
const oldPassword = shallowRef('')
const newPassword = shallowRef('')
const confirmPass = shallowRef('')
const passSaving  = shallowRef(false)
const passError   = shallowRef('')

const otpRef     = useTemplateRef<InstanceType<typeof OtpInput>>('otpRef')
const otpValue   = shallowRef('')
const otpSending = shallowRef(false)
const countdown  = shallowRef(0)
let countdownTimer: ReturnType<typeof setInterval> | null = null

import { computed } from 'vue'

const passHint = computed(() => {
  if (!newPassword.value) return ''
  if (newPassword.value.length < 6) return 'Минимум 6 символов'
  if (confirmPass.value && newPassword.value !== confirmPass.value) return 'Пароли не совпадают'
  return ''
})

const canSavePass = computed(() =>
  !!oldPassword.value && newPassword.value.length >= 6 && newPassword.value === confirmPass.value
)

async function changePassword() {
  passSaving.value = true
  passError.value  = ''
  try {
    await adminsApi.changeMyPassword(oldPassword.value, newPassword.value)
    passMode.value    = 'done'
    oldPassword.value = ''
    newPassword.value = ''
    confirmPass.value = ''
  } catch (e: any) {
    passError.value = e?.message ?? 'Ошибка при смене пароля'
  } finally {
    passSaving.value = false
  }
}

function startCountdown() {
  countdown.value = 60
  if (countdownTimer) clearInterval(countdownTimer)
  countdownTimer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0 && countdownTimer) { clearInterval(countdownTimer); countdownTimer = null }
  }, 1000)
}

async function sendForgotOtp() {
  if (!auth.adminLogin) return
  otpSending.value = true
  passError.value  = ''
  try {
    await authApi.forgotPassword(auth.adminLogin, 'admin')
    passMode.value = 'otp'
    startCountdown()
  } catch (e: any) {
    passError.value = e?.message ?? 'Не удалось отправить код'
  } finally {
    otpSending.value = false
  }
}

async function resendOtp() {
  if (countdown.value > 0) return
  await sendForgotOtp()
}

function handleOtpComplete(code: string) {
  otpValue.value = code
}

async function resetWithOtp() {
  if (!auth.adminLogin || !otpValue.value || newPassword.value.length < 6) return
  passSaving.value = true
  passError.value  = ''
  try {
    await authApi.resetPassword(auth.adminLogin, otpValue.value, newPassword.value, 'admin')
    passMode.value    = 'done'
    newPassword.value = ''
    confirmPass.value = ''
    otpValue.value    = ''
  } catch (e: any) {
    passError.value = e?.message ?? 'Неверный код или ошибка'
    otpRef.value?.shake()
  } finally {
    passSaving.value = false
  }
}
</script>

<template>
  <AdminLayout>
    <main class="flex-1 overflow-y-auto p-5 lg:p-8">

      <div class="mb-8">
        <h2 class="font-heading text-xl lg:text-2xl font-bold mb-1" style="color:hsl(var(--foreground))">
          Настройки аккаунта
        </h2>
        <p class="font-body text-sm" style="color:hsl(var(--muted))">
          {{ auth.adminLogin }}
        </p>
      </div>

      <div class="max-w-md">

        <section class="card-glass p-6 rounded-xl">
          <h3 class="font-heading mb-5 text-base" style="color:hsl(var(--foreground))">Смена пароля</h3>

          <!-- Успех -->
          <div v-if="passMode === 'done'" class="flex flex-col items-center gap-3 py-6 text-center">
            <span class="mono-tag" style="color:hsl(var(--success))">готово</span>
            <p class="font-body text-sm" style="color:hsl(var(--muted))">Пароль успешно изменён.</p>
            <button class="btn-ghost text-sm" @click="passMode = 'form'">Изменить ещё раз</button>
          </div>

          <!-- OTP-режим -->
          <template v-else-if="passMode === 'otp'">
            <p class="font-body mb-4 text-sm" style="color:hsl(var(--muted))">
              Код отправлен на email администратора. Введите его и задайте новый пароль.
            </p>
            <div class="mb-5 flex justify-center">
              <OtpInput ref="otpRef" @complete="handleOtpComplete" />
            </div>
            <div class="flex flex-col gap-4 mb-4">
              <div>
                <label class="font-body mb-1.5 block text-xs" style="color:hsl(var(--muted))">Новый пароль</label>
                <div class="relative">
                  <input v-model="newPassword" :type="showNewPass ? 'text' : 'password'"
                         placeholder="••••••••" class="input-field w-full pr-10" />
                  <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2"
                          style="color:hsl(var(--muted))" @click="showNewPass = !showNewPass">
                    <EyeOff v-if="showNewPass" :size="15" /><Eye v-else :size="15" />
                  </button>
                </div>
              </div>
              <div>
                <label class="font-body mb-1.5 block text-xs" style="color:hsl(var(--muted))">Повторите пароль</label>
                <input v-model="confirmPass" :type="showNewPass ? 'text' : 'password'"
                       placeholder="••••••••" class="input-field w-full" />
              </div>
              <p v-if="passHint" class="font-mono text-xs" style="color:hsl(var(--danger))">{{ passHint }}</p>
            </div>
            <p v-if="passError" class="font-mono mb-3 rounded-md px-3 py-2 text-xs"
               style="background:hsl(var(--danger)/0.1);color:hsl(var(--danger))">{{ passError }}</p>
            <div class="flex items-center justify-between gap-3">
              <div class="font-body text-xs" style="color:hsl(var(--muted))">
                <button v-if="countdown === 0" class="underline underline-offset-2"
                        style="color:hsl(var(--primary))" @click="resendOtp">
                  Отправить повторно
                </button>
                <span v-else>
                  Повторно через <span class="font-mono" style="color:hsl(var(--foreground))">{{ countdown }}с</span>
                </span>
              </div>
              <button class="btn-primary flex items-center gap-2 text-sm"
                      :disabled="passSaving || !otpValue || newPassword.length < 6 || newPassword !== confirmPass"
                      @click="resetWithOtp">
                <span v-if="passSaving" class="inline-block h-4 w-4 animate-spin rounded-full border-2"
                      style="border-color:rgba(255,255,255,0.3);border-top-color:white" />
                {{ passSaving ? 'Сохранение…' : 'Сохранить пароль' }}
              </button>
            </div>
          </template>

          <!-- Обычная смена -->
          <template v-else>
            <div class="flex flex-col gap-4 mb-5">
              <div>
                <label class="font-body mb-1.5 block text-xs" style="color:hsl(var(--muted))">Старый пароль</label>
                <div class="relative">
                  <input v-model="oldPassword" :type="showOldPass ? 'text' : 'password'"
                         placeholder="••••••••" class="input-field w-full pr-10" />
                  <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2"
                          style="color:hsl(var(--muted))" @click="showOldPass = !showOldPass">
                    <EyeOff v-if="showOldPass" :size="15" /><Eye v-else :size="15" />
                  </button>
                </div>
                <button class="mt-1.5 font-body text-xs underline underline-offset-2"
                        style="color:hsl(var(--primary));background:none;border:none;cursor:pointer;padding:0"
                        :disabled="otpSending" @click="sendForgotOtp">
                  {{ otpSending ? 'Отправка кода…' : 'Забыли пароль?' }}
                </button>
              </div>
              <div>
                <label class="font-body mb-1.5 block text-xs" style="color:hsl(var(--muted))">Новый пароль</label>
                <div class="relative">
                  <input v-model="newPassword" :type="showNewPass ? 'text' : 'password'"
                         placeholder="••••••••" class="input-field w-full pr-10" />
                  <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2"
                          style="color:hsl(var(--muted))" @click="showNewPass = !showNewPass">
                    <EyeOff v-if="showNewPass" :size="15" /><Eye v-else :size="15" />
                  </button>
                </div>
              </div>
              <div>
                <label class="font-body mb-1.5 block text-xs" style="color:hsl(var(--muted))">Повторите пароль</label>
                <input v-model="confirmPass" :type="showNewPass ? 'text' : 'password'"
                       placeholder="••••••••" class="input-field w-full" />
              </div>
              <p v-if="passHint" class="font-mono text-xs" style="color:hsl(var(--danger))">{{ passHint }}</p>
            </div>
            <p v-if="passError" class="font-mono mb-3 rounded-md px-3 py-2 text-xs"
               style="background:hsl(var(--danger)/0.1);color:hsl(var(--danger))">{{ passError }}</p>
            <button class="btn-primary flex items-center gap-2 text-sm"
                    :disabled="passSaving || !canSavePass" @click="changePassword">
              <span v-if="passSaving" class="inline-block h-4 w-4 animate-spin rounded-full border-2"
                    style="border-color:rgba(255,255,255,0.3);border-top-color:white" />
              <Save v-else :size="14" />
              {{ passSaving ? 'Сохранение…' : 'Сменить пароль' }}
            </button>
          </template>
        </section>

      </div>
    </main>
  </AdminLayout>
</template>
