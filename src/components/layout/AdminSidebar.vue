<script setup lang="ts">
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { LayoutDashboard, Users, Key, Plus, LogOut, X, ShieldCheck, Settings } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import InitialsAvatar from '@/components/common/InitialsAvatar.vue'

const emit = defineEmits<{ close: [] }>()

const route  = useRoute()
const router = useRouter()
const auth   = useAuthStore()

const navItems = [
  { label: 'Дашборд',          to: '/admin',               icon: LayoutDashboard, exact: true },
  { label: 'Команды',          to: '/admin/teams',          icon: Users },
  { label: 'Инвайт-коды',      to: '/admin/codes',          icon: Key },
  { label: 'Создать событие',  to: '/admin/events/create',  icon: Plus },
  { label: 'Администраторы',   to: '/admin/admins',         icon: ShieldCheck },
  { label: 'Настройки',        to: '/admin/settings',       icon: Settings },
]

function isActive(to: string, exact = false): boolean {
  if (exact) return route.path === to
  return route.path.startsWith(to)
}

function logout() {
  auth.logout()
  router.push('/')
}
</script>

<template>
  <aside
    class="flex flex-col h-full w-64 border-r"
    style="background: hsl(var(--surface)); border-color: hsl(var(--border));"
  >
    <!-- Логотип + кнопка закрытия (мобильные) -->
    <div class="flex items-center justify-between px-5 py-4 border-b" style="border-color: hsl(var(--border));">
      <RouterLink to="/" class="flex items-center gap-2.5" style="text-decoration: none;">
        <img
          src="/logo.png"
          alt="IT-Куб"
          class="h-8 w-auto object-contain"
          style="filter: drop-shadow(0 0 5px hsl(var(--primary) / 0.3));"
        />
        <span class="font-heading font-bold text-sm" style="color: hsl(var(--foreground));">IT-КУБ</span>
      </RouterLink>
      <button
        class="lg:hidden p-1 rounded"
        style="color: hsl(var(--muted));"
        @click="emit('close')"
      >
        <X :size="18" />
      </button>
    </div>

    <!-- Навигация -->
    <nav class="flex-1 px-3 py-4 flex flex-col gap-1">
      <RouterLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        :class="['admin-nav-link', { active: isActive(item.to, item.exact) }]"
        @click="emit('close')"
      >
        <component :is="item.icon" :size="18" />
        {{ item.label }}
      </RouterLink>
    </nav>

    <!-- Пользователь -->
    <div class="px-3 py-4 border-t" style="border-color: hsl(var(--border));">
      <div class="flex items-center gap-3 px-2 mb-3">
        <InitialsAvatar name="Admin" size="sm" />
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium truncate" style="color: hsl(var(--foreground));">
            {{ auth.adminLogin ?? 'admin' }}
          </p>
          <p class="font-mono text-xs" style="color: hsl(var(--muted));">Администратор</p>
        </div>
      </div>
      <button class="admin-nav-link w-full" @click="logout">
        <LogOut :size="18" />
        Выйти
      </button>
    </div>
  </aside>
</template>
