<script setup lang="ts">
import { computed, onMounted, reactive, shallowRef, useTemplateRef, watchEffect } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { Menu, Save, Eye, EyeOff, ArrowLeft } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useTeamsStore } from '@/stores/teams'
import { teamsApi } from '@/api/teams'
import { authApi } from '@/api/auth'
import CaptainSidebar from '@/components/layout/CaptainSidebar.vue'
import OtpInput from '@/components/captain/OtpInput.vue'

const router     = useRouter()
const auth       = useAuthStore()
const teamsStore = useTeamsStore()

if (!auth.isCaptain) router.replace('/login')

onMounted(async () => {
  if (teamsStore.myTeams.length === 0) await teamsStore.fetchMe()
})

const sidebarOpen = shallowRef(false)
const firstTeam   = computed(() => teamsStore.myTeams[0] ?? null)

// ── Редактирование личных данных ───────────────────────────────────
const profileForm = reactive({ captainName: '', phone: '' })
const profileSaving  = shallowRef(false)
const profileSuccess = shallowRef(false)
const profileError   = shallowRef('')

function initProfileForm() {
  if (!firstTeam.value) return
  profileForm.captainName = firstTeam.value.captainName
  profileForm.phone       = firstTeam.value.phone
}

async function saveProfile() {
  profileSaving.value  = true
  profileSuccess.value = false
  profileError.value   = ''
  try {
    await teamsApi.updateMyProfile({
      captainName: profileForm.captainName.trim(),
      phone:       profileForm.phone.trim(),
    })
    // Обновить локально во всех командах
    for (const team of teamsStore.myTeams) {
      team.captainName = profileForm.captainName.trim()
      team.phone       = profileForm.phone.trim()
    }
    profileSuccess.value = true
    setTimeout(() => { profileSuccess.value = false }, 3000)
  } catch (e: any) {
    profileError.value = e?.message ?? 'Ошибка при сохранении'
  } finally {
    profileSaving.value = false
  }
}

// Инициализировать форму когда данные загрузятся
watchEffect(() => {
  if (firstTeam.value && !profileForm.captainName) initProfileForm()
})

// ── Смена пароля ───────────────────────────────────────────────────
type PassMode = 'form' | 'otp' | 'done'
const passMode     = shallowRef<PassMode>('form')
const showOldPass  = shallowRef(false)
const showNewPass  = shallowRef(false)
const oldPassword  = shallowRef('')
const newPassword  = shallowRef('')
const confirmPass  = shallowRef('')
const passSaving   = shallowRef(false)
const passError    = shallowRef('')

const otpRef      = useTemplateRef<InstanceType<typeof OtpInput>>('otpRef')
const otpValue    = shallowRef('')
const otpSending  = shallowRef(false)
const countdown   = shallowRef(0)
let countdownTimer: ReturnType<typeof setInterval> | null = null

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
    await teamsApi.changeMyPassword(oldPassword.value, newPassword.value)
    passMode.value = 'done'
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
  if (!auth.captainLogin) return
  otpSending.value = true
  passError.value  = ''
  try {
    await authApi.forgotPassword(auth.captainLogin, 'captain')
    passMode.value = 'otp'
    startCountdown()
  } catch (e: any) {
    passError.value = e?.message ?? 'Не удалось отправить код'
  } finally {
    otpSending.value = false
  }
}

async function resendOtp() {
  if (countdown.value > 0 || !auth.captainLogin) return
  await sendForgotOtp()
}

function handleOtpComplete(code: string) {
  otpValue.value = code
}

async function resetWithOtp() {
  if (!auth.captainLogin || !otpValue.value || newPassword.value.length < 6) return
  passSaving.value = true
  passError.value  = ''
  try {
    await authApi.resetPassword(auth.captainLogin, otpValue.value, newPassword.value, 'captain')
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
  <div class="flex min-h-screen" style="background: hsl(var(--background))">

    <!-- Мобильный оверлей -->
    <Transition enter-active-class="transition-opacity duration-200" enter-from-class="opacity-0"
                leave-active-class="transition-opacity duration-200" leave-to-class="opacity-0">
      <div v-if="sidebarOpen" class="fixed inset-0 z-20 lg:hidden" style="background:rgba(0,0,0,0.6)"
           @click="sidebarOpen = false" />
    </Transition>

    <aside :class="['fixed inset-y-0 left-0 z-30 transition-transform duration-300 lg:static lg:translate-x-0',
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full']">
      <CaptainSidebar />
    </aside>

    <div class="flex flex-1 flex-col overflow-hidden">
      <header class="flex items-center gap-4 border-b px-4 py-3 lg:hidden"
              style="background:hsl(var(--surface));border-color:hsl(var(--border))">
        <button style="color:hsl(var(--muted))" @click="sidebarOpen = true"><Menu :size="20" /></button>
        <span class="font-heading text-sm" style="color:hsl(var(--foreground))">IT-КУБ</span>
      </header>

      <main class="flex-1 overflow-y-auto p-6 lg:p-8 max-w-xl">
        <RouterLink to="/cabinet" class="mb-6 flex items-center gap-1.5 font-body text-sm"
                    style="color:hsl(var(--muted));text-decoration:none">
          <ArrowLeft :size="14" /> Назад к мероприятиям
        </RouterLink>

        <h2 class="font-heading mb-8 text-xl" style="color:hsl(var(--foreground))">Настройки</h2>

        <!-- ── Личные данные ── -->
        <section class="card-glass p-6 mb-6">
          <h3 class="font-heading mb-5 text-base" style="color:hsl(var(--foreground))">Личные данные</h3>

          <div class="grid gap-4 sm:grid-cols-2 mb-5">
            <div class="sm:col-span-2">
              <label class="font-body mb-1.5 block text-xs" style="color:hsl(var(--muted))">ФИО капитана</label>
              <input v-model="profileForm.captainName" type="text" class="input-field w-full"
                     :placeholder="firstTeam?.captainName ?? ''" />
            </div>
            <div>
              <label class="font-body mb-1.5 block text-xs" style="color:hsl(var(--muted))">Email</label>
              <input :value="firstTeam?.email ?? ''" type="email" class="input-field w-full"
                     disabled style="opacity:0.5;cursor:not-allowed" title="Email нельзя изменить" />
            </div>
            <div>
              <label class="font-body mb-1.5 block text-xs" style="color:hsl(var(--muted))">Телефон</label>
              <input v-model="profileForm.phone" type="tel" class="input-field w-full"
                     :placeholder="firstTeam?.phone ?? ''" />
            </div>
          </div>

          <p v-if="profileError" class="font-mono mb-3 rounded-md px-3 py-2 text-xs"
             style="background:hsl(var(--danger)/0.1);color:hsl(var(--danger))">{{ profileError }}</p>

          <div class="flex items-center gap-3">
            <button class="btn-primary flex items-center gap-2 text-sm"
                    :disabled="profileSaving" @click="saveProfile">
              <span v-if="profileSaving" class="inline-block h-4 w-4 animate-spin rounded-full border-2"
                    style="border-color:rgba(255,255,255,0.3);border-top-color:white" />
              <Save v-else :size="14" />
              {{ profileSaving ? 'Сохранение…' : 'Сохранить' }}
            </button>
            <Transition enter-active-class="transition-opacity duration-300" enter-from-class="opacity-0"
                        leave-active-class="transition-opacity duration-300" leave-to-class="opacity-0">
              <span v-if="profileSuccess" class="font-body text-sm" style="color:hsl(var(--success))">
                Сохранено ✓
              </span>
            </Transition>
          </div>
        </section>

        <!-- ── Пароль ── -->
        <section class="card-glass p-6">
          <h3 class="font-heading mb-5 text-base" style="color:hsl(var(--foreground))">Пароль</h3>

          <!-- Успех -->
          <div v-if="passMode === 'done'"
               class="flex flex-col items-center gap-3 py-6 text-center">
            <span class="mono-tag" style="color:hsl(var(--success))">готово</span>
            <p class="font-body text-sm" style="color:hsl(var(--muted))">Пароль успешно изменён.</p>
            <button class="btn-ghost text-sm" @click="passMode = 'form'">Изменить ещё раз</button>
          </div>

          <!-- OTP → новый пароль -->
          <template v-else-if="passMode === 'otp'">
            <p class="font-body mb-4 text-sm" style="color:hsl(var(--muted))">
              Код отправлен на ваш email. Введите его и задайте новый пароль.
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
                <span v-else>Повторно через <span class="font-mono" style="color:hsl(var(--foreground))">{{ countdown }}с</span></span>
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

          <!-- Обычная смена: старый + новый -->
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
                        :disabled="otpSending"
                        @click="sendForgotOtp">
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

      </main>
    </div>
  </div>
</template>
