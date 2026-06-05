<script setup lang="ts">
import { shallowRef, computed, onMounted, watch, reactive } from 'vue'
import { Plus, Zap, Trash2, Pencil } from 'lucide-vue-next'
import { useInviteCodesStore } from '@/stores/inviteCodes'
import type { InviteCode, InviteCodeStatus } from '@/types'
import { formatDate } from '@/types'
import StatusBadge from '@/components/common/StatusBadge.vue'

const props = defineProps<{ eventId: string }>()

const store = useInviteCodesStore()

onMounted(() => { if (props.eventId) store.fetchByEvent(props.eventId) })
watch(() => props.eventId, (id) => { if (id) store.fetchByEvent(id) })

const codes = computed<InviteCode[]>(() => store.getCodesByEvent(props.eventId))

type BadgeStatus = 'open' | 'confirmed' | 'closed'
function toBadgeStatus(s: InviteCodeStatus): BadgeStatus {
  if (s === 'active') return 'open'
  if (s === 'used')   return 'confirmed'
  return 'closed'
}

function usageLabel(code: InviteCode): string {
  if (code.maxUses === 0) return `${code.usedCount} / ∞`
  return `${code.usedCount} / ${code.maxUses}`
}

// ── Генерация ──────────────────────────────────────────────────────
const showGenerateModal = shallowRef(false)
const generateCount     = shallowRef(1)
const generateMaxUses   = shallowRef(0)
const isGenerating      = shallowRef(false)

function openGenerateModal() {
  generateCount.value   = 1
  generateMaxUses.value = 0
  showGenerateModal.value = true
}

async function confirmGenerate() {
  isGenerating.value = true
  try {
    await store.generateCodes(
      props.eventId,
      Math.min(Math.max(generateCount.value, 1), 10),
      Math.max(generateMaxUses.value, 0),
    )
    showGenerateModal.value = false
  } finally {
    isGenerating.value = false
  }
}

// ── Ручной ввод ────────────────────────────────────────────────────
const showManualModal  = shallowRef(false)
const manualCode       = shallowRef('')
const manualMaxUses    = shallowRef(0)
const manualError      = shallowRef('')
const isAddingManual   = shallowRef(false)

function openManualModal() {
  manualCode.value     = ''
  manualMaxUses.value  = 0
  manualError.value    = ''
  showManualModal.value = true
}

async function confirmManual() {
  if (!manualCode.value.trim()) { manualError.value = 'Введите код'; return }
  isAddingManual.value = true
  manualError.value    = ''
  try {
    await store.addManualCode(props.eventId, manualCode.value, Math.max(manualMaxUses.value, 0))
    showManualModal.value = false
  } catch (e: any) {
    manualError.value = e?.message ?? 'Ошибка при добавлении кода'
  } finally {
    isAddingManual.value = false
  }
}

// ── Редактирование ─────────────────────────────────────────────────
const editingCode   = shallowRef<InviteCode | null>(null)
const editForm      = reactive({ code: '', maxUses: 0 })
const editError     = shallowRef('')
const isSavingEdit  = shallowRef(false)

function openEditModal(code: InviteCode) {
  editingCode.value  = code
  editForm.code      = code.code
  editForm.maxUses   = code.maxUses
  editError.value    = ''
}

async function confirmEdit() {
  if (!editingCode.value) return
  isSavingEdit.value = true
  editError.value    = ''
  try {
    await store.updateCode(editingCode.value.id, {
      code:    editForm.code.trim().toUpperCase() || undefined,
      maxUses: Math.max(Number(editForm.maxUses) || 0, 0),
    })
    editingCode.value = null
  } catch (e: any) {
    editError.value = e?.message ?? 'Ошибка при сохранении'
  } finally {
    isSavingEdit.value = false
  }
}

// ── Удаление ───────────────────────────────────────────────────────
const deletingId  = shallowRef<string | null>(null)
const isDeleting  = shallowRef(false)

function confirmDelete(id: string) { deletingId.value = id }

async function executeDelete() {
  if (!deletingId.value) return
  isDeleting.value = true
  try {
    await store.deleteCode(deletingId.value)
    deletingId.value = null
  } finally {
    isDeleting.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <!-- Top bar -->
    <div class="flex items-center justify-between flex-wrap gap-3">
      <h2 class="font-heading text-lg font-bold" style="color: hsl(var(--foreground))">
        Коды приглашения
      </h2>
      <div class="flex items-center gap-2">
        <button class="btn-ghost flex items-center gap-2" @click="openGenerateModal">
          <Zap :size="15" /> Генерировать
        </button>
        <button class="btn-ghost flex items-center gap-2" @click="openManualModal">
          <Plus :size="15" /> Добавить вручную
        </button>
      </div>
    </div>

    <!-- Table -->
    <div class="overflow-x-auto rounded-xl border" style="border-color: hsl(var(--border))">
      <table class="data-table w-full">
        <thead>
          <tr>
            <th>Код</th>
            <th>Статус</th>
            <th>Использования</th>
            <th>Создан</th>
            <th>Использован</th>
            <th>Действия</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="codes.length === 0">
            <td colspan="6" class="text-center py-10 font-body" style="color: hsl(var(--muted))">
              Коды не найдены
            </td>
          </tr>
          <tr v-for="code in codes" :key="code.id">
            <td><span class="mono-tag">{{ code.code }}</span></td>
            <td><StatusBadge :status="toBadgeStatus(code.status)" size="sm" /></td>
            <td>
              <span
                class="font-mono text-xs px-2 py-0.5 rounded"
                :style="{
                  background: code.maxUses > 0 && code.usedCount >= code.maxUses
                    ? 'hsl(var(--danger) / 0.1)' : 'hsl(var(--surface-raised))',
                  color: code.maxUses > 0 && code.usedCount >= code.maxUses
                    ? 'hsl(var(--danger))' : 'hsl(var(--foreground))',
                }"
              >
                {{ usageLabel(code) }}
              </span>
            </td>
            <td class="font-mono text-xs whitespace-nowrap" style="color: hsl(var(--muted))">
              {{ formatDate(code.createdAt) }}
            </td>
            <td class="font-mono text-xs whitespace-nowrap" style="color: hsl(var(--muted))">
              {{ code.usedAt ? formatDate(code.usedAt) : '—' }}
            </td>
            <td>
              <div class="flex items-center gap-1">
                <button class="action-btn" title="Редактировать" @click="openEditModal(code)">
                  <Pencil :size="13" />
                </button>
                <button class="action-btn danger" title="Удалить" @click="confirmDelete(code.id)">
                  <Trash2 :size="13" />
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p class="text-xs font-mono" style="color: hsl(var(--muted))">
      Всего кодов: {{ codes.length }} ·
      Активных: {{ codes.filter(c => c.status === 'active').length }}
    </p>
  </div>

  <!-- ── Генерировать ── -->
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="showGenerateModal" class="modal-backdrop" @click.self="showGenerateModal = false">
        <div class="modal-panel card-glass rounded-2xl p-6 flex flex-col gap-5">
          <h3 class="font-heading font-bold text-base" style="color: hsl(var(--foreground))">
            Генерировать коды
          </h3>

          <div class="flex flex-col gap-4">
            <div>
              <label class="mono-tag mb-1.5 block">Количество (1–10)</label>
              <input v-model.number="generateCount" type="number" min="1" max="10" class="input-field" />
            </div>
            <div>
              <label class="mono-tag mb-1.5 block">Лимит использований</label>
              <input v-model.number="generateMaxUses" type="number" min="0" class="input-field" />
              <p class="font-mono mt-1 text-xs" style="color: hsl(var(--muted))">0 — без ограничений</p>
            </div>
          </div>

          <div class="flex items-center gap-3 justify-end">
            <button class="btn-ghost" @click="showGenerateModal = false">Отмена</button>
            <button class="btn-primary flex items-center gap-2" :disabled="isGenerating" @click="confirmGenerate">
              <span v-if="isGenerating" class="inline-block h-4 w-4 animate-spin rounded-full border-2" style="border-color:rgba(255,255,255,0.3);border-top-color:white" />
              {{ isGenerating ? 'Создание…' : 'Генерировать' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>

  <!-- ── Добавить вручную ── -->
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="showManualModal" class="modal-backdrop" @click.self="showManualModal = false">
        <div class="modal-panel card-glass rounded-2xl p-6 flex flex-col gap-5">
          <h3 class="font-heading font-bold text-base" style="color: hsl(var(--foreground))">
            Добавить код вручную
          </h3>

          <div class="flex flex-col gap-4">
            <div>
              <label class="mono-tag mb-1.5 block">Код приглашения</label>
              <input
                v-model="manualCode"
                type="text"
                placeholder="ITCUBE2025"
                class="input-field font-mono uppercase"
                @keydown.enter="confirmManual"
              />
              <p v-if="manualError" class="mt-1 text-xs font-mono" style="color: hsl(var(--danger))">
                {{ manualError }}
              </p>
            </div>
            <div>
              <label class="mono-tag mb-1.5 block">Лимит использований</label>
              <input v-model.number="manualMaxUses" type="number" min="0" class="input-field" />
              <p class="font-mono mt-1 text-xs" style="color: hsl(var(--muted))">0 — без ограничений</p>
            </div>
          </div>

          <div class="flex items-center gap-3 justify-end">
            <button class="btn-ghost" @click="showManualModal = false">Отмена</button>
            <button class="btn-primary flex items-center gap-2" :disabled="isAddingManual" @click="confirmManual">
              <span v-if="isAddingManual" class="inline-block h-4 w-4 animate-spin rounded-full border-2" style="border-color:rgba(255,255,255,0.3);border-top-color:white" />
              {{ isAddingManual ? 'Добавление…' : 'Добавить' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>

  <!-- ── Редактировать ── -->
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="editingCode" class="modal-backdrop" @click.self="editingCode = null">
        <div class="modal-panel card-glass rounded-2xl p-6 flex flex-col gap-5">
          <h3 class="font-heading font-bold text-base" style="color: hsl(var(--foreground))">
            Редактировать код
          </h3>

          <div class="flex flex-col gap-4">
            <div>
              <label class="mono-tag mb-1.5 block">Код приглашения</label>
              <input
                v-model="editForm.code"
                type="text"
                class="input-field font-mono uppercase"
              />
            </div>
            <div>
              <label class="mono-tag mb-1.5 block">Лимит использований</label>
              <input v-model.number="editForm.maxUses" type="number" min="0" class="input-field" />
              <p class="font-mono mt-1 text-xs" style="color: hsl(var(--muted))">0 — без ограничений</p>
            </div>
          </div>

          <p v-if="editError" class="font-mono text-xs" style="color: hsl(var(--danger))">{{ editError }}</p>

          <div class="flex items-center gap-3 justify-end">
            <button class="btn-ghost" @click="editingCode = null">Отмена</button>
            <button class="btn-primary flex items-center gap-2" :disabled="isSavingEdit" @click="confirmEdit">
              <span v-if="isSavingEdit" class="inline-block h-4 w-4 animate-spin rounded-full border-2" style="border-color:rgba(255,255,255,0.3);border-top-color:white" />
              {{ isSavingEdit ? 'Сохранение…' : 'Сохранить' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>

  <!-- ── Подтверждение удаления ── -->
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="deletingId" class="modal-backdrop" @click.self="deletingId = null">
        <div class="modal-panel card-glass rounded-2xl p-6 flex flex-col gap-4">
          <h3 class="font-heading font-bold text-base" style="color: hsl(var(--foreground))">
            Удалить код?
          </h3>
          <p class="font-body text-sm" style="color: hsl(var(--muted))">
            Это действие нельзя отменить.
          </p>
          <div class="flex items-center gap-3 justify-end">
            <button class="btn-ghost" @click="deletingId = null">Отмена</button>
            <button
              class="btn-primary flex items-center gap-2"
              style="background: hsl(var(--danger))"
              :disabled="isDeleting"
              @click="executeDelete"
            >
              <span v-if="isDeleting" class="inline-block h-4 w-4 animate-spin rounded-full border-2" style="border-color:rgba(255,255,255,0.3);border-top-color:white" />
              {{ isDeleting ? 'Удаление…' : 'Удалить' }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: 1px solid transparent;
  cursor: pointer;
  color: hsl(var(--muted));
  background: transparent;
  transition: color 0.15s, background 0.15s, border-color 0.15s;
}
.action-btn:hover {
  color: hsl(var(--foreground));
  background: hsl(var(--surface-raised));
  border-color: hsl(var(--border));
}
.action-btn.danger:hover {
  color: hsl(var(--danger));
  background: hsl(var(--danger) / 0.1);
  border-color: hsl(var(--danger) / 0.25);
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: hsl(var(--background) / 0.7);
  backdrop-filter: blur(6px);
}
.modal-panel { width: 100%; max-width: 420px; }

.modal-enter-active, .modal-leave-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.modal-enter-from, .modal-leave-to { opacity: 0; transform: scale(0.96); }
</style>
