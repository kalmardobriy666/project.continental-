<script setup lang="ts">
import { reactive, shallowRef, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, Trash2, ChevronRight } from 'lucide-vue-next'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import { useEventsStore } from '@/stores/events'

const router      = useRouter()
const eventsStore = useEventsStore()

interface TrackDraft {
  id: number
  name: string
  limit: number
}

const form = reactive({
  name:                 '',
  type:                 'hackathon' as 'hackathon' | 'competition' | 'workshop' | 'masterclass',
  shortDescription:     '',
  fullDescription:      '',
  startDate:            '',
  endDate:              '',
  registrationDeadline: '',
  location:             '',
})

let trackIdCounter = 0
const tracks = reactive<TrackDraft[]>([{ id: ++trackIdCounter, name: '', limit: 30 }])

const submitAttempted = shallowRef(false)
const successMessage  = shallowRef('')
const errorMessage    = shallowRef('')
const isSubmitting    = shallowRef(false)

const errors = computed(() => ({
  name: submitAttempted.value && !form.name.trim() ? 'Название обязательно' : '',
  tracks: submitAttempted.value
    ? tracks
        .map((t, i) => ({
          index: i,
          name:  !t.name.trim() ? 'Укажите название трека' : '',
          limit: t.limit < 1   ? 'Лимит не менее 1'       : '',
        }))
        .filter(e => e.name || e.limit)
    : [],
}))

const isValid = computed(
  () => form.name.trim() && tracks.every(t => t.name.trim() && t.limit >= 1)
)

function addTrack() {
  if (tracks.length >= 10) return
  tracks.push({ id: ++trackIdCounter, name: '', limit: 30 })
}

function removeTrack(index: number) {
  if (tracks.length <= 1) return
  tracks.splice(index, 1)
}

function getTrackError(index: number, field: 'name' | 'limit'): string {
  return errors.value.tracks.find(e => e.index === index)?.[field] ?? ''
}

async function handleSubmit() {
  submitAttempted.value = true
  if (!isValid.value) return

  isSubmitting.value = true
  errorMessage.value = ''
  try {
    await eventsStore.addEvent({
      name:                 form.name.trim(),
      type:                 form.type,
      description:          form.shortDescription.trim(),
      fullDescription:      form.fullDescription.trim() || undefined,
      date:                 form.startDate            || undefined,
      dateEnd:              form.endDate              || undefined,
      registrationDeadline: form.registrationDeadline || undefined,
      location:             form.location.trim()      || undefined,
      tracks: tracks.map(t => ({ name: t.name.trim(), limit: t.limit })),
    })
    successMessage.value = 'Событие успешно создано!'
    await new Promise(r => setTimeout(r, 700))
    router.push('/admin')
  } catch (e: any) {
    errorMessage.value = e?.message ?? 'Ошибка при создании события'
  } finally {
    isSubmitting.value = false
  }
}

const EVENT_TYPES = [
  { value: 'hackathon',   label: 'Хакатон' },
  { value: 'competition', label: 'Соревнование' },
  { value: 'workshop',    label: 'Воркшоп' },
  { value: 'masterclass', label: 'Мастер-класс' },
] as const
</script>

<template>
  <AdminLayout>
    <main class="flex-1 overflow-y-auto p-5 lg:p-8">

      <!-- Хлебные крошки -->
      <div class="flex items-center gap-2 mb-6 font-body text-sm" style="color: hsl(var(--muted));">
        <router-link to="/admin" class="hover:underline" style="color: hsl(var(--muted));">Дашборд</router-link>
        <ChevronRight :size="14" />
        <span style="color: hsl(var(--foreground));">Создать событие</span>
      </div>

      <div class="mb-8">
        <h2 class="font-heading text-xl lg:text-2xl font-bold mb-1" style="color: hsl(var(--foreground));">
          Создать событие
        </h2>
        <p class="font-body text-sm" style="color: hsl(var(--muted));">
          Заполните информацию о новом событии и настройте треки
        </p>
      </div>

      <div
        v-if="successMessage"
        class="rounded-xl px-5 py-3 mb-6 font-body text-sm font-medium"
        style="background: hsl(var(--success) / 0.12); color: hsl(var(--success)); border: 1px solid hsl(var(--success) / 0.3);"
      >
        {{ successMessage }}
      </div>

      <form @submit.prevent="handleSubmit" novalidate>

        <!-- Основная информация -->
        <div class="rounded-xl border p-5 lg:p-6 mb-6" style="background: hsl(var(--surface)); border-color: hsl(var(--border));">
          <h3 class="font-heading text-sm font-semibold uppercase tracking-widest mb-5" style="color: hsl(var(--muted));">
            Основная информация
          </h3>
          <div class="grid grid-cols-1 gap-5">

            <div>
              <label class="block font-body text-sm font-medium mb-1.5" style="color: hsl(var(--foreground));">
                Название события <span style="color: hsl(var(--danger));">*</span>
              </label>
              <input
                v-model="form.name"
                type="text"
                placeholder="Например: IT-Cube Hackathon 2025"
                class="input-field w-full font-body"
                :style="errors.name ? 'border-color: hsl(var(--danger));' : ''"
              />
              <p v-if="errors.name" class="font-body text-xs mt-1" style="color: hsl(var(--danger));">{{ errors.name }}</p>
            </div>

            <div>
              <label class="block font-body text-sm font-medium mb-1.5" style="color: hsl(var(--foreground));">
                Тип события <span style="color: hsl(var(--danger));">*</span>
              </label>
              <select v-model="form.type" class="input-field w-full font-body">
                <option v-for="t in EVENT_TYPES" :key="t.value" :value="t.value">{{ t.label }}</option>
              </select>
            </div>

            <div>
              <label class="block font-body text-sm font-medium mb-1.5" style="color: hsl(var(--foreground));">Краткое описание</label>
              <textarea v-model="form.shortDescription" :rows="3" placeholder="Краткое описание для превью..." class="input-field w-full font-body resize-none" />
            </div>

            <div>
              <label class="block font-body text-sm font-medium mb-1.5" style="color: hsl(var(--foreground));">Полное описание</label>
              <textarea v-model="form.fullDescription" :rows="5" placeholder="Подробное описание, требования, программа..." class="input-field w-full font-body resize-y" />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label class="block font-body text-sm font-medium mb-1.5" style="color: hsl(var(--foreground));">Дата начала</label>
                <input v-model="form.startDate" type="date" class="input-field w-full font-mono text-sm" />
              </div>
              <div>
                <label class="block font-body text-sm font-medium mb-1.5" style="color: hsl(var(--foreground));">Дата окончания</label>
                <input v-model="form.endDate" type="date" class="input-field w-full font-mono text-sm" />
              </div>
              <div>
                <label class="block font-body text-sm font-medium mb-1.5" style="color: hsl(var(--foreground));">Дедлайн регистрации</label>
                <input v-model="form.registrationDeadline" type="date" class="input-field w-full font-mono text-sm" />
              </div>
            </div>

            <div>
              <label class="block font-body text-sm font-medium mb-1.5" style="color: hsl(var(--foreground));">Место проведения</label>
              <input v-model="form.location" type="text" placeholder="Город, адрес или онлайн..." class="input-field w-full font-body" />
            </div>
          </div>
        </div>

        <!-- Треки -->
        <div class="rounded-xl border p-5 lg:p-6 mb-8" style="background: hsl(var(--surface)); border-color: hsl(var(--border));">
          <div class="flex items-center justify-between mb-5">
            <div>
              <h3 class="font-heading text-sm font-semibold uppercase tracking-widest" style="color: hsl(var(--muted));">Треки</h3>
              <p class="font-body text-xs mt-0.5" style="color: hsl(var(--muted));">Минимум 1, максимум 10</p>
            </div>
            <button
              type="button"
              class="btn-ghost flex items-center gap-1.5 text-sm"
              :disabled="tracks.length >= 10"
              :style="tracks.length >= 10 ? 'opacity: 0.4; cursor: not-allowed;' : ''"
              @click="addTrack"
            >
              <Plus :size="15" />
              Добавить трек
            </button>
          </div>

          <div class="flex flex-col gap-3">
            <div
              v-for="(track, index) in tracks"
              :key="track.id"
              class="flex items-start gap-3 rounded-lg border p-3"
              style="background: hsl(var(--surface-raised)); border-color: hsl(var(--border));"
            >
              <span class="mono-tag font-mono text-xs mt-2.5 shrink-0 w-6 text-center" style="color: hsl(var(--muted));">
                {{ index + 1 }}
              </span>
              <div class="flex-1 min-w-0">
                <input
                  v-model="track.name"
                  type="text"
                  :placeholder="`Название трека ${index + 1}`"
                  class="input-field w-full font-body text-sm"
                  :style="getTrackError(index, 'name') ? 'border-color: hsl(var(--danger));' : ''"
                />
                <p v-if="getTrackError(index, 'name')" class="font-body text-xs mt-1" style="color: hsl(var(--danger));">
                  {{ getTrackError(index, 'name') }}
                </p>
              </div>
              <div class="w-24 shrink-0">
                <input
                  v-model.number="track.limit"
                  type="number"
                  min="1"
                  max="9999"
                  placeholder="Лимит"
                  class="input-field w-full font-mono text-sm text-right"
                  :style="getTrackError(index, 'limit') ? 'border-color: hsl(var(--danger));' : ''"
                />
              </div>
              <button
                type="button"
                class="mt-2 p-1.5 rounded transition-colors shrink-0"
                style="color: hsl(var(--muted));"
                :disabled="tracks.length <= 1"
                :style="{ opacity: tracks.length <= 1 ? '0.3' : '1', cursor: tracks.length <= 1 ? 'not-allowed' : 'pointer' }"
                @click="removeTrack(index)"
              >
                <Trash2 :size="16" />
              </button>
            </div>
          </div>
        </div>

        <!-- Кнопки -->
        <div class="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            class="btn-primary font-body font-semibold flex items-center gap-2"
            :disabled="isSubmitting"
          >
            <span v-if="isSubmitting" class="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            {{ isSubmitting ? 'Создаём…' : 'Создать событие' }}
          </button>
          <router-link to="/admin" class="btn-ghost font-body text-sm">Отмена</router-link>
        </div>

        <p v-if="submitAttempted && !isValid" class="font-body text-sm mt-4" style="color: hsl(var(--danger));">
          Исправьте ошибки выше перед сохранением
        </p>
        <p v-if="errorMessage" class="font-mono text-sm mt-4 rounded-md px-3 py-2" style="color: hsl(var(--danger)); background: hsl(var(--danger) / 0.1);">
          {{ errorMessage }}
        </p>
      </form>

    </main>
  </AdminLayout>
</template>
