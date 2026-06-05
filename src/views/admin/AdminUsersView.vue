<script setup lang="ts">
import { ref, shallowRef, onMounted, reactive } from 'vue'
import { UserPlus, Trash2, Copy, Check, ShieldCheck } from 'lucide-vue-next'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import { adminsApi, type AdminUser, type CreateAdminResult } from '@/api/admins'
import { formatDate } from '@/types'

const admins  = ref<AdminUser[]>([])
const loading = shallowRef(false)

async function load() {
  loading.value = true
  try { admins.value = await adminsApi.getAll() }
  finally { loading.value = false }
}

onMounted(load)

// --- Создание администратора ---
const showModal  = shallowRef(false)
const isCreating = shallowRef(false)
const createError = shallowRef('')

const form = reactive({ name: '', login: '', email: '' })

function openModal() {
  form.name  = ''
  form.login = ''
  form.email = ''
  createError.value = ''
  newAdmin.value    = null
  showModal.value   = true
}

const newAdmin = shallowRef<CreateAdminResult | null>(null)

async function handleCreate() {
  if (!form.name.trim() || !form.login.trim() || !form.email.trim()) {
    createError.value = 'Заполните все поля'; return
  }
  isCreating.value  = true
  createError.value = ''
  try {
    const result = await adminsApi.create({
      name:  form.name.trim(),
      login: form.login.trim(),
      email: form.email.trim(),
    })
    admins.value.unshift(result)
    newAdmin.value = result
  } catch (e: any) {
    createError.value = e?.message ?? 'Ошибка при создании'
  } finally {
    isCreating.value = false
  }
}

async function handleDelete(id: string) {
  await adminsApi.remove(id)
  admins.value = admins.value.filter(a => a.id !== id)
}

// --- Копирование ---
type CopyField = 'login' | 'password'
const copiedField = shallowRef<CopyField | null>(null)

async function copyText(field: CopyField, value: string) {
  try {
    await navigator.clipboard.writeText(value)
    copiedField.value = field
    setTimeout(() => { copiedField.value = null }, 2000)
  } catch { /* буфер недоступен */ }
}
</script>

<template>
  <AdminLayout>
    <main class="flex-1 overflow-y-auto p-5 lg:p-8">

      <!-- Шапка -->
      <div class="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h2 class="font-heading text-xl lg:text-2xl font-bold mb-1" style="color: hsl(var(--foreground));">
            Администраторы
          </h2>
          <p class="font-body text-sm" style="color: hsl(var(--muted));">
            Управление учётными записями администраторов
          </p>
        </div>
        <button class="btn-primary flex items-center gap-2 font-body text-sm" @click="openModal">
          <UserPlus :size="16" />
          Добавить администратора
        </button>
      </div>

      <!-- Загрузка -->
      <div v-if="loading" class="flex justify-center py-16">
        <span class="inline-block h-7 w-7 animate-spin rounded-full border-2"
          style="border-color: hsl(var(--border)); border-top-color: hsl(var(--primary));" />
      </div>

      <!-- Таблица администраторов -->
      <template v-else>
        <div v-if="admins.length" class="overflow-x-auto rounded-xl border" style="border-color: hsl(var(--border));">
          <table class="data-table w-full min-w-[520px]">
            <thead>
              <tr>
                <th>Имя</th>
                <th>Логин</th>
                <th>Email</th>
                <th>Дата создания</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="admin in admins" :key="admin.id">
                <td>
                  <div class="flex items-center gap-2">
                    <div class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                      style="background: hsl(var(--primary) / 0.12); color: hsl(var(--primary));">
                      <ShieldCheck :size="14" />
                    </div>
                    <span class="font-body font-medium text-sm" style="color: hsl(var(--foreground));">
                      {{ admin.name }}
                    </span>
                  </div>
                </td>
                <td>
                  <span class="mono-tag font-mono text-xs">{{ admin.login }}</span>
                </td>
                <td class="font-mono text-xs" style="color: hsl(var(--muted));">
                  {{ admin.email }}
                </td>
                <td class="font-mono text-xs whitespace-nowrap" style="color: hsl(var(--muted));">
                  {{ formatDate(admin.createdAt) }}
                </td>
                <td>
                  <button
                    class="delete-btn"
                    title="Удалить администратора"
                    @click="handleDelete(admin.id)"
                  >
                    <Trash2 :size="14" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Пусто -->
        <div
          v-else
          class="card-glass rounded-xl p-12 flex flex-col items-center justify-center text-center"
        >
          <ShieldCheck :size="40" class="mb-4" style="color: hsl(var(--muted));" />
          <p class="font-heading text-base font-semibold mb-1" style="color: hsl(var(--foreground));">
            Дополнительных администраторов нет
          </p>
          <p class="font-body text-sm mb-5" style="color: hsl(var(--muted));">
            Добавьте администратора, чтобы делегировать доступ
          </p>
          <button class="btn-primary flex items-center gap-2 text-sm" @click="openModal">
            <UserPlus :size="15" />
            Добавить
          </button>
        </div>
      </template>

    </main>
  </AdminLayout>

  <!-- Модальное окно -->
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-200"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-200"
      leave-to-class="opacity-0"
    >
      <div
        v-if="showModal"
        class="fixed inset-0 z-50 flex items-center justify-center px-4"
        style="background: rgba(0,0,0,0.7);"
        @click.self="showModal = false"
      >
        <div
          class="card-glass w-full max-w-md rounded-2xl p-6 flex flex-col gap-5"
          style="animation: scale-in 0.2s cubic-bezier(0.34,1.56,0.64,1) both;"
        >

          <!-- Результат создания -->
          <template v-if="newAdmin">
            <div class="flex items-center gap-3">
              <div class="flex h-10 w-10 items-center justify-center rounded-xl"
                style="background: hsl(var(--success) / 0.12); color: hsl(var(--success));">
                <ShieldCheck :size="20" />
              </div>
              <div>
                <h3 class="font-heading font-bold text-base" style="color: hsl(var(--foreground));">
                  Администратор создан
                </h3>
                <p class="font-body text-xs mt-0.5" style="color: hsl(var(--muted));">
                  Сохраните данные — пароль показывается один раз
                </p>
              </div>
            </div>

            <div class="rounded-xl border overflow-hidden" style="border-color: hsl(var(--border));">

              <!-- Логин -->
              <div class="flex items-center justify-between px-4 py-3 gap-3"
                style="border-bottom: 1px solid hsl(var(--border));">
                <div>
                  <p class="font-body text-xs mb-0.5" style="color: hsl(var(--muted));">Логин</p>
                  <p class="font-mono text-sm font-semibold" style="color: hsl(var(--foreground));">
                    {{ newAdmin.login }}
                  </p>
                </div>
                <button class="copy-btn" @click="copyText('login', newAdmin.login)">
                  <Check v-if="copiedField === 'login'" :size="13" />
                  <Copy v-else :size="13" />
                  <span>{{ copiedField === 'login' ? 'Скопировано' : 'Копировать' }}</span>
                </button>
              </div>

              <!-- Пароль -->
              <div class="flex items-center justify-between px-4 py-3 gap-3">
                <div>
                  <p class="font-body text-xs mb-0.5" style="color: hsl(var(--muted));">Пароль</p>
                  <p class="font-mono text-sm font-semibold" style="color: hsl(var(--primary));">
                    {{ newAdmin.password }}
                  </p>
                </div>
                <button class="copy-btn" @click="copyText('password', newAdmin.password)">
                  <Check v-if="copiedField === 'password'" :size="13" />
                  <Copy v-else :size="13" />
                  <span>{{ copiedField === 'password' ? 'Скопировано' : 'Копировать' }}</span>
                </button>
              </div>
            </div>

            <div class="flex items-center gap-3 pt-1">
              <p class="font-body text-xs flex-1" style="color: hsl(var(--muted));">
                Email: {{ newAdmin.email }}
              </p>
              <button class="btn-primary text-sm" @click="showModal = false">Готово</button>
            </div>
          </template>

          <!-- Форма создания -->
          <template v-else>
            <h3 class="font-heading font-bold text-base" style="color: hsl(var(--foreground));">
              Новый администратор
            </h3>

            <div class="flex flex-col gap-4">
              <div>
                <label class="font-body text-xs mb-1.5 block" style="color: hsl(var(--muted));">
                  Имя <span style="color: hsl(var(--danger));">*</span>
                </label>
                <input v-model="form.name" type="text" placeholder="Иван Иванов" class="input-field w-full" />
              </div>
              <div>
                <label class="font-body text-xs mb-1.5 block" style="color: hsl(var(--muted));">
                  Логин <span style="color: hsl(var(--danger));">*</span>
                </label>
                <input v-model="form.login" type="text" placeholder="ivan_admin" class="input-field w-full font-mono" @keydown.enter="handleCreate" />
              </div>
              <div>
                <label class="font-body text-xs mb-1.5 block" style="color: hsl(var(--muted));">
                  Email (для 2FA) <span style="color: hsl(var(--danger));">*</span>
                </label>
                <input v-model="form.email" type="email" placeholder="ivan@example.com" class="input-field w-full" @keydown.enter="handleCreate" />
              </div>

              <p v-if="createError" class="font-mono text-xs rounded-md px-3 py-2"
                style="color: hsl(var(--danger)); background: hsl(var(--danger) / 0.1);">
                {{ createError }}
              </p>
            </div>

            <div class="flex items-center gap-3 justify-end pt-1">
              <button class="btn-ghost text-sm" @click="showModal = false">Отмена</button>
              <button
                class="btn-primary flex items-center gap-2 text-sm"
                :disabled="isCreating"
                @click="handleCreate"
              >
                <span v-if="isCreating" class="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                {{ isCreating ? 'Создаём…' : 'Создать' }}
              </button>
            </div>
          </template>

        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.delete-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid transparent;
  background: transparent;
  color: hsl(var(--muted));
  cursor: pointer;
  transition: color 0.15s, background 0.15s, border-color 0.15s;
}
.delete-btn:hover {
  color: hsl(var(--danger));
  background: hsl(var(--danger) / 0.1);
  border-color: hsl(var(--danger) / 0.25);
}
.copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 10px;
  border-radius: 6px;
  border: 1px solid hsl(var(--border));
  background: transparent;
  color: hsl(var(--muted));
  font-size: 11px;
  font-family: 'Manrope', sans-serif;
  cursor: pointer;
  white-space: nowrap;
  transition: all 0.15s;
}
.copy-btn:hover {
  border-color: hsl(var(--primary));
  color: hsl(var(--primary));
}
@keyframes scale-in {
  from { opacity: 0; transform: scale(0.95); }
  to   { opacity: 1; transform: scale(1); }
}
</style>
