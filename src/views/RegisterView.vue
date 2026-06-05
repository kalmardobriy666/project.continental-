<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useEventsStore } from '@/stores/events'
import { useAuthStore } from '@/stores/auth'
import { useRegistration, useQuickJoin } from '@/composables/useRegistration'
import StepIndicator from '@/components/registration/StepIndicator.vue'
import StepTrackSelect from '@/components/registration/StepTrackSelect.vue'
import StepTeamDetails from '@/components/registration/StepTeamDetails.vue'
import StepInviteCode from '@/components/registration/StepInviteCode.vue'
import OtpInput from '@/components/captain/OtpInput.vue'
import SuccessScreen from '@/components/registration/SuccessScreen.vue'

const props = defineProps<{ slug: string }>()

const eventsStore = useEventsStore()
const auth        = useAuthStore()

const event = computed(() => eventsStore.getEventBySlug(props.slug))
const isRegistrationOpen = computed(
  () => event.value != null && event.value.status !== 'closed',
)

const eventId     = computed(() => event.value?.id     ?? '')
const eventTracks = computed(() => event.value?.tracks ?? [])

// Обычная регистрация (новый капитан, 4 шага)
const reg = useRegistration(eventId, eventTracks)
const isSuccess = computed(() => reg.result.value !== null)

// Быстрая регистрация (существующий капитан, 2 шага)
const quick = useQuickJoin(eventId, eventTracks)
const isQuickSuccess = computed(() => quick.result.value !== null)
</script>

<template>
  <div class="relative min-h-screen pt-24" style="background: hsl(var(--background))">
    <div class="relative z-10 mx-auto max-w-2xl px-6 pb-16">

      <!-- Мероприятие не найдено / регистрация закрыта -->
      <template v-if="!event || !isRegistrationOpen">
        <div class="card-glass mt-12 flex flex-col items-center gap-4 px-8 py-14 text-center">
          <span class="mono-tag" style="color: hsl(var(--danger))">
            {{ !event ? '404' : 'CLOSED' }}
          </span>
          <h2 class="font-heading text-xl" style="color: hsl(var(--foreground))">
            {{ !event ? 'Мероприятие не найдено' : 'Регистрация закрыта' }}
          </h2>
          <RouterLink to="/events" class="btn-primary mt-2">← Все мероприятия</RouterLink>
        </div>
      </template>

      <!-- ── СУЩЕСТВУЮЩИЙ КАПИТАН — быстрая регистрация ── -->
      <template v-else-if="auth.isCaptain">

        <!-- Успех -->
        <template v-if="isQuickSuccess">
          <div class="card-glass mt-12 flex flex-col items-center gap-4 px-8 py-14 text-center">
            <span class="mono-tag" style="color: hsl(var(--success))">готово</span>
            <h2 class="font-heading text-xl" style="color: hsl(var(--foreground))">
              Заявка на «{{ event.name }}» подана!
            </h2>
            <p class="font-body text-sm" style="color: hsl(var(--muted))">
              Направление: <strong>{{ quick.selectedTrack.value?.name }}</strong>
            </p>
            <RouterLink to="/cabinet" class="btn-primary mt-2">Перейти в кабинет →</RouterLink>
          </div>
        </template>

        <template v-else>
          <nav class="mb-8 flex items-center gap-2 font-mono text-xs" style="color: hsl(var(--muted))">
            <RouterLink to="/events" style="color: hsl(var(--muted)); text-decoration: none">Мероприятия</RouterLink>
            <span class="opacity-40">/</span>
            <RouterLink :to="`/events/${event.slug}`" style="color: hsl(var(--foreground)); text-decoration: none">
              {{ event.name }}
            </RouterLink>
            <span class="opacity-40">/</span>
            <span style="color: hsl(var(--primary))">Регистрация</span>
          </nav>

          <div class="card-glass mb-6 flex items-center gap-3 px-5 py-3 rounded-xl">
            <span class="mono-tag" style="color: hsl(var(--primary))">капитан</span>
            <p class="font-body text-sm" style="color: hsl(var(--muted))">
              Вы уже зарегистрированы — выберите направление и введите код.
            </p>
          </div>

          <div
            v-if="quick.error.value"
            class="mb-4 rounded-lg px-4 py-3 font-mono text-xs"
            style="background: hsl(var(--danger) / 0.1); color: hsl(var(--danger))"
          >
            {{ quick.error.value }}
          </div>

          <!-- Шаг 1: направление -->
          <template v-if="quick.step.value === 1">
            <div class="card-glass mb-4 p-6">
              <h2 class="font-heading mb-1 text-lg" style="color: hsl(var(--foreground))">Выберите направление</h2>
              <p class="font-body mb-6 text-sm" style="color: hsl(var(--muted))">Выберите трек для участия.</p>
              <StepTrackSelect
                :tracks="event.tracks"
                :selected-track-id="quick.trackId.value"
                @select="quick.selectTrack"
              />
            </div>
            <div class="flex justify-end">
              <button
                class="btn-primary"
                :disabled="!quick.canGoNext.value"
                :style="!quick.canGoNext.value ? 'opacity:0.5;cursor:not-allowed' : ''"
                @click="quick.goNext"
              >
                Далее →
              </button>
            </div>
          </template>

          <!-- Шаг 2: код -->
          <template v-else-if="quick.step.value === 2">
            <div class="card-glass mb-4 p-6">
              <h2 class="font-heading mb-1 text-lg" style="color: hsl(var(--foreground))">Код приглашения</h2>
              <p class="font-body mb-6 text-sm" style="color: hsl(var(--muted))">Введите код от организаторов.</p>
              <StepInviteCode v-model="quick.inviteCode.value" />
            </div>
            <div class="flex items-center justify-between gap-3">
              <button class="btn-ghost" @click="quick.goPrev">← Назад</button>
              <button
                class="btn-primary flex items-center gap-2"
                :disabled="quick.isSubmitting.value || !quick.canGoNext.value"
                :style="(quick.isSubmitting.value || !quick.canGoNext.value) ? 'opacity:0.7;cursor:not-allowed' : ''"
                @click="quick.submit"
              >
                <span
                  v-if="quick.isSubmitting.value"
                  class="inline-block h-4 w-4 animate-spin rounded-full border-2"
                  style="border-color:rgba(255,255,255,0.3);border-top-color:white"
                />
                {{ quick.isSubmitting.value ? 'Отправка…' : 'Подать заявку' }}
              </button>
            </div>
          </template>
        </template>
      </template>

      <!-- ── НОВЫЙ КАПИТАН — полная регистрация (4 шага) ── -->
      <template v-else>

        <!-- Успех -->
        <template v-if="isSuccess && reg.result.value">
          <SuccessScreen
            :team-name="reg.formData.value.teamName"
            :login="reg.result.value.login"
            :password="reg.result.value.password"
            :event-name="event.name"
            :track-name="event.tracks.find(t => t.id === reg.formData.value.trackId)?.name ?? ''"
          />
        </template>

        <template v-else>
          <nav class="mb-8 flex items-center gap-2 font-mono text-xs" style="color: hsl(var(--muted))">
            <RouterLink to="/events" style="color: hsl(var(--muted)); text-decoration: none">Мероприятия</RouterLink>
            <span class="opacity-40">/</span>
            <RouterLink :to="`/events/${event.slug}`" style="color: hsl(var(--foreground)); text-decoration: none">
              {{ event.name }}
            </RouterLink>
            <span class="opacity-40">/</span>
            <span style="color: hsl(var(--primary))">Регистрация</span>
          </nav>

          <!-- Подсказка войти -->
          <div class="card-glass mb-6 flex items-center justify-between gap-4 px-5 py-3 rounded-xl">
            <p class="font-body text-sm" style="color: hsl(var(--muted))">Уже зарегистрированы?</p>
            <RouterLink
              :to="`/login?redirect=/events/${event.slug}/register`"
              class="btn-ghost text-sm"
            >
              Войти в аккаунт →
            </RouterLink>
          </div>

          <StepIndicator :current-step="reg.step.value" class="mb-8" />

          <div
            v-if="reg.error.value"
            class="mb-4 rounded-lg px-4 py-3 font-mono text-xs"
            style="background: hsl(var(--danger) / 0.1); color: hsl(var(--danger))"
          >
            {{ reg.error.value }}
          </div>

          <!-- Шаг 1: направление -->
          <template v-if="reg.step.value === 1">
            <div class="card-glass mb-4 p-6">
              <h2 class="font-heading mb-1 text-lg" style="color: hsl(var(--foreground))">Выберите направление</h2>
              <p class="font-body mb-6 text-sm" style="color: hsl(var(--muted))">Выберите один из доступных треков.</p>
              <StepTrackSelect
                :tracks="event.tracks"
                :selected-track-id="reg.formData.value.trackId"
                @select="reg.selectTrack"
              />
            </div>
            <div class="flex justify-end">
              <button
                class="btn-primary"
                :disabled="!reg.canGoNext.value"
                :style="!reg.canGoNext.value ? 'opacity:0.5;cursor:not-allowed' : ''"
                @click="reg.goNext"
              >
                Далее →
              </button>
            </div>
          </template>

          <!-- Шаг 2: данные команды -->
          <template v-else-if="reg.step.value === 2">
            <div class="card-glass mb-4 p-6">
              <h2 class="font-heading mb-1 text-lg" style="color: hsl(var(--foreground))">Данные команды</h2>
              <p class="font-body mb-6 text-sm" style="color: hsl(var(--muted))">Заполните информацию о команде и капитане.</p>
              <StepTeamDetails
                :model-value="{
                  teamName:    reg.formData.value.teamName,
                  captainName: reg.formData.value.captainName,
                  email:       reg.formData.value.email,
                  phone:       reg.formData.value.phone,
                }"
                @update:model-value="(val) => {
                  reg.formData.value.teamName    = val.teamName
                  reg.formData.value.captainName = val.captainName
                  reg.formData.value.email       = val.email
                  reg.formData.value.phone       = val.phone
                }"
                :hints="reg.validationHints.value"
              />
            </div>
            <div class="flex items-center justify-between gap-3">
              <button class="btn-ghost" @click="reg.goPrev">← Назад</button>
              <button
                class="btn-primary flex items-center gap-2"
                :disabled="!reg.canGoNext.value || reg.isSendingOtp.value"
                :style="(!reg.canGoNext.value || reg.isSendingOtp.value) ? 'opacity:0.5;cursor:not-allowed' : ''"
                @click="reg.goNext"
              >
                <span
                  v-if="reg.isSendingOtp.value"
                  class="inline-block h-4 w-4 animate-spin rounded-full border-2"
                  style="border-color:rgba(255,255,255,0.3);border-top-color:white"
                />
                {{ reg.isSendingOtp.value ? 'Отправка кода…' : 'Далее →' }}
              </button>
            </div>
          </template>

          <!-- Шаг 3: подтверждение email -->
          <template v-else-if="reg.step.value === 3">
            <div class="card-glass mb-4 p-6">
              <h2 class="font-heading mb-1 text-lg" style="color: hsl(var(--foreground))">Подтверждение email</h2>
              <p class="font-body mb-2 text-sm" style="color: hsl(var(--muted))">
                Мы отправили код на
                <strong style="color: hsl(var(--foreground))">{{ reg.formData.value.email }}</strong>.
              </p>
              <p class="font-mono mb-6 text-xs" style="color: hsl(var(--muted))">Код действует 10 минут.</p>
              <OtpInput @change="reg.emailOtp.value = $event" />
            </div>
            <div class="flex items-center justify-between gap-3">
              <button class="btn-ghost" @click="reg.goPrev">← Назад</button>
              <button
                class="btn-primary flex items-center gap-2"
                :disabled="reg.isSubmitting.value || !reg.canGoNext.value"
                :style="(reg.isSubmitting.value || !reg.canGoNext.value) ? 'opacity:0.7;cursor:not-allowed' : ''"
                @click="reg.verifyEmailOtp"
              >
                <span
                  v-if="reg.isSubmitting.value"
                  class="inline-block h-4 w-4 animate-spin rounded-full border-2"
                  style="border-color:rgba(255,255,255,0.3);border-top-color:white"
                />
                {{ reg.isSubmitting.value ? 'Проверка…' : 'Подтвердить' }}
              </button>
            </div>
          </template>

          <!-- Шаг 4: инвайт-код -->
          <template v-else-if="reg.step.value === 4">
            <div class="card-glass mb-4 p-6">
              <h2 class="font-heading mb-1 text-lg" style="color: hsl(var(--foreground))">Код приглашения</h2>
              <p class="font-body mb-6 text-sm" style="color: hsl(var(--muted))">Введите код от организаторов.</p>
              <StepInviteCode v-model="reg.formData.value.inviteCode" />
            </div>
            <div class="flex items-center justify-between gap-3">
              <button class="btn-ghost" @click="reg.goPrev">← Назад</button>
              <button
                class="btn-primary flex items-center gap-2"
                :disabled="reg.isSubmitting.value || !reg.canGoNext.value"
                :style="(reg.isSubmitting.value || !reg.canGoNext.value) ? 'opacity:0.7;cursor:not-allowed' : ''"
                @click="reg.submit"
              >
                <span
                  v-if="reg.isSubmitting.value"
                  class="inline-block h-4 w-4 animate-spin rounded-full border-2"
                  style="border-color:rgba(255,255,255,0.3);border-top-color:white"
                />
                {{ reg.isSubmitting.value ? 'Отправка…' : 'Зарегистрировать команду' }}
              </button>
            </div>
          </template>

        </template>
      </template>

    </div>
  </div>
</template>
