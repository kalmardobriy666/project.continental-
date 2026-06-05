<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { ClipboardList, LogOut, Settings } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { useTeamsStore } from '@/stores/teams'
import InitialsAvatar from '@/components/common/InitialsAvatar.vue'

const router = useRouter()
const auth       = useAuthStore()
const teamsStore = useTeamsStore()

const firstTeam = computed(() => teamsStore.myTeams[0] ?? null)

function logout() {
  auth.logout()
  router.push('/')
}
</script>

<template>
  <aside
    class="flex flex-col border-r"
    style="
      background: hsl(var(--surface));
      border-color: hsl(var(--border));
      width: 240px;
      min-height: 100vh;
    "
  >
    <!-- Логотип -->
    <div class="px-5 py-4 border-b" style="border-color: hsl(var(--border))">
      <RouterLink to="/" class="flex items-center gap-2.5" style="text-decoration: none">
        <img
          src="/logo.png"
          alt="IT-Куб"
          class="h-8 w-auto object-contain"
          style="filter: drop-shadow(0 0 5px hsl(var(--primary) / 0.3))"
        />
        <span class="font-heading font-bold text-sm" style="color: hsl(var(--foreground))">IT-КУБ</span>
      </RouterLink>
    </div>

    <!-- Информация о пользователе -->
    <div class="px-5 py-5 border-b" style="border-color: hsl(var(--border))">
      <div class="flex items-center gap-3">
        <InitialsAvatar :name="firstTeam?.captainName ?? 'К'" size="md" />
        <div class="min-w-0">
          <p class="font-medium text-sm truncate" style="color: hsl(var(--foreground))">
            {{ firstTeam?.captainName ?? 'Капитан' }}
          </p>
          <p class="font-mono text-xs truncate" style="color: hsl(var(--muted))">
            {{ auth.captainLogin ?? '' }}
          </p>
        </div>
      </div>
    </div>

    <!-- Навигация -->
    <nav class="flex-1 px-3 py-4 flex flex-col gap-1">
      <RouterLink to="/cabinet" class="admin-nav-link" :class="{ active: $route.path === '/cabinet' }">
        <ClipboardList :size="18" />
        Мои мероприятия
      </RouterLink>
      <RouterLink to="/cabinet/settings" class="admin-nav-link" :class="{ active: $route.path === '/cabinet/settings' }">
        <Settings :size="18" />
        Настройки
      </RouterLink>
    </nav>

    <!-- Выход -->
    <div class="px-3 py-4 border-t" style="border-color: hsl(var(--border))">
      <button class="admin-nav-link w-full" @click="logout">
        <LogOut :size="18" />
        Выйти
      </button>
    </div>
  </aside>
</template>
