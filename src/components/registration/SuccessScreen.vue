<script setup lang="ts">
import { shallowRef } from 'vue'
import { CheckCircle2, Copy, Check } from 'lucide-vue-next'
import { RouterLink } from 'vue-router'

const props = defineProps<{
  teamName:  string
  login:     string
  password:  string
  eventName: string
  trackName: string
}>()

type CopyField = 'login' | 'password'

const copiedField = shallowRef<CopyField | null>(null)

async function copyToClipboard(field: CopyField, value: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(value)
    copiedField.value = field
    setTimeout(() => { copiedField.value = null }, 2000)
  } catch {
    // буфер обмена недоступен
  }
}

function isCopied(field: CopyField): boolean {
  return copiedField.value === field
}
</script>

<template>
  <div class="success-screen">
    <div class="success-icon-wrap">
      <CheckCircle2 class="success-icon" :size="64" stroke-width="1.5" />
    </div>

    <h2 class="success-title font-heading">Команда зарегистрирована!</h2>

    <p class="success-subtitle font-body">
      {{ eventName }}
      <span class="subtitle-sep">/</span>
      {{ trackName }}
    </p>

    <div class="credentials-card">
      <div class="credentials-header">
        <span class="mono-tag">Ваши данные для входа:</span>
      </div>

      <div class="credentials-list">
        <!-- Логин -->
        <div class="credential-row">
          <span class="credential-label font-body">Логин</span>
          <div class="credential-value-wrap">
            <span class="credential-value font-mono">{{ login }}</span>
            <button
              type="button"
              class="copy-btn"
              :class="{ 'copy-btn-copied': isCopied('login') }"
              :aria-label="isCopied('login') ? 'Скопировано' : 'Скопировать логин'"
              @click="copyToClipboard('login', login)"
            >
              <Check v-if="isCopied('login')" :size="14" />
              <Copy v-else :size="14" />
              <span class="copy-label font-body">
                {{ isCopied('login') ? 'Скопировано!' : 'Копировать' }}
              </span>
            </button>
          </div>
        </div>

        <div class="credential-divider" />

        <!-- Пароль -->
        <div class="credential-row">
          <span class="credential-label font-body">Пароль</span>
          <div class="credential-value-wrap">
            <span class="credential-value font-mono">{{ password }}</span>
            <button
              type="button"
              class="copy-btn"
              :class="{ 'copy-btn-copied': isCopied('password') }"
              :aria-label="isCopied('password') ? 'Скопировано' : 'Скопировать пароль'"
              @click="copyToClipboard('password', password)"
            >
              <Check v-if="isCopied('password')" :size="14" />
              <Copy v-else :size="14" />
              <span class="copy-label font-body">
                {{ isCopied('password') ? 'Скопировано!' : 'Копировать' }}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <p class="save-note font-body">
      Сохраните данные — они не будут показаны повторно
    </p>

    <RouterLink to="/login" class="btn-primary dashboard-btn font-body">
      В личный кабинет →
    </RouterLink>
  </div>
</template>

<style scoped>
.success-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 20px;
  animation: scale-in 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

@keyframes scale-in {
  from { opacity: 0; transform: scale(0.9); }
  to   { opacity: 1; transform: scale(1); }
}

.success-icon-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 96px;
  height: 96px;
  border-radius: 50%;
  background: hsl(var(--success) / 0.1);
  box-shadow:
    0 0 0 12px hsl(var(--success) / 0.06),
    0 0 40px hsl(var(--success) / 0.2);
}

.success-icon { color: hsl(var(--success)); }

.success-title {
  font-size: 28px;
  font-weight: 700;
  color: hsl(var(--foreground));
  margin: 0;
  line-height: 1.2;
}

.success-subtitle {
  font-size: 15px;
  color: hsl(var(--muted));
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}

.subtitle-sep { opacity: 0.4; }

.credentials-card {
  width: 100%;
  max-width: 480px;
  background: hsl(var(--surface-raised));
  border: 1px solid hsl(var(--border));
  border-radius: 16px;
  overflow: hidden;
}

.credentials-header {
  padding: 12px 20px;
  border-bottom: 1px solid hsl(var(--border));
  display: flex;
  align-items: center;
}

.credentials-list { padding: 4px 0; }

.credential-divider {
  height: 1px;
  background: hsl(var(--border));
  margin: 0 20px;
}

.credential-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 20px;
  gap: 12px;
  flex-wrap: wrap;
}

.credential-label {
  font-size: 13px;
  color: hsl(var(--muted));
  flex-shrink: 0;
  min-width: 80px;
  text-align: left;
}

.credential-value-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.credential-value {
  font-size: 14px;
  color: hsl(var(--foreground));
  letter-spacing: 0.04em;
  word-break: break-all;
}

.copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 6px;
  border: 1px solid hsl(var(--border));
  background: transparent;
  color: hsl(var(--muted));
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.copy-btn:hover {
  border-color: hsl(var(--primary));
  color: hsl(var(--primary));
  background: hsl(var(--primary) / 0.06);
}

.copy-btn-copied {
  border-color: hsl(var(--success));
  color: hsl(var(--success));
  background: hsl(var(--success) / 0.08);
}

.copy-btn-copied:hover {
  border-color: hsl(var(--success));
  color: hsl(var(--success));
  background: hsl(var(--success) / 0.08);
}

.copy-label {
  font-size: 12px;
  font-weight: 500;
}

.save-note {
  font-size: 13px;
  color: hsl(var(--muted));
  margin: 0;
  opacity: 0.8;
}

.dashboard-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  font-size: 15px;
  font-weight: 600;
  padding: 12px 28px;
}
</style>
