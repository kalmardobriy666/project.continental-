<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { Menu, X } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'

const auth        = useAuthStore()
const router      = useRouter()
const mobileOpen  = ref(false)

const navLinks = [
  { label: 'События',     to: '/events'   },
  { label: 'О платформе', to: '/about'    },
  { label: 'Контакты',    to: '/contacts' },
]

function handleLogout() {
  auth.logout()
  router.push('/')
}
</script>

<template>
  <nav
    class="fixed top-0 left-0 right-0 z-50 border-b"
    style="
      background: hsl(var(--background) / 0.92);
      backdrop-filter: blur(14px);
      border-color: hsl(var(--border));
    "
  >
    <div class="section-padding mx-auto max-w-7xl flex items-center justify-between h-16">

      <!-- Логотип -->
      <RouterLink to="/" class="flex items-center gap-2.5 group" style="text-decoration: none">
        <img
          src="/logo.png"
          alt="IT-Куб логотип"
          class="h-9 w-auto object-contain"
          style="filter: drop-shadow(0 0 6px hsl(var(--primary) / 0.35))"
        />
        <span
          class="font-heading font-bold text-sm tracking-tight"
          style="color: hsl(var(--foreground))"
        >IT-КУБ</span>
      </RouterLink>

      <!-- Центральная навигация (десктоп) -->
      <div class="hidden md:flex items-center gap-1">
        <RouterLink
          v-for="link in navLinks"
          :key="link.label"
          :to="link.to"
          class="px-4 py-2 rounded-md text-sm font-body font-medium transition-colors duration-200"
          style="color: hsl(var(--muted)); text-decoration: none"
          active-class="nav-link-active"
          @mouseenter="(e: MouseEvent) => ((e.target as HTMLElement).style.color = 'hsl(var(--foreground))')"
          @mouseleave="(e: MouseEvent) => { if (!(e.target as HTMLElement).classList.contains('router-link-active')) (e.target as HTMLElement).style.color = 'hsl(var(--muted))' }"
        >
          {{ link.label }}
        </RouterLink>
      </div>

      <!-- Правые кнопки (десктоп) -->
      <div class="hidden md:flex items-center gap-3">
        <template v-if="auth.isAuthenticated">
          <RouterLink
            :to="auth.isAdmin ? '/admin' : '/cabinet'"
            class="btn-ghost text-sm px-4 py-2"
          >
            {{ auth.isAdmin ? 'Панель админа' : 'Мой кабинет' }}
          </RouterLink>
          <button class="btn-ghost text-sm px-4 py-2" @click="handleLogout">Выйти</button>
        </template>
        <template v-else>
          <RouterLink to="/login" class="btn-ghost text-sm px-4 py-2">Войти</RouterLink>
          <RouterLink to="/events" class="btn-primary text-sm px-4 py-2">
            Зарегистрировать команду
          </RouterLink>
        </template>
      </div>

      <!-- Мобильное меню — кнопка -->
      <button
        class="md:hidden p-2 rounded-md transition-colors"
        style="color: hsl(var(--muted))"
        @click="mobileOpen = !mobileOpen"
      >
        <X v-if="mobileOpen" :size="20" />
        <Menu v-else :size="20" />
      </button>
    </div>

    <!-- Мобильное меню -->
    <Transition
      enter-active-class="transition-all duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition-all duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <div
        v-if="mobileOpen"
        class="md:hidden border-t px-6 py-4 flex flex-col gap-2"
        style="border-color: hsl(var(--border)); background: hsl(var(--surface))"
      >
        <RouterLink
          v-for="link in navLinks"
          :key="link.label"
          :to="link.to"
          class="py-2.5 text-sm font-body font-medium"
          style="color: hsl(var(--muted)); text-decoration: none"
          @click="mobileOpen = false"
        >
          {{ link.label }}
        </RouterLink>
        <div class="border-t pt-3 mt-1 flex flex-col gap-2" style="border-color: hsl(var(--border))">
          <template v-if="auth.isAuthenticated">
            <RouterLink
              :to="auth.isAdmin ? '/admin' : '/cabinet'"
              class="btn-ghost text-sm w-full justify-center"
              @click="mobileOpen = false"
            >
              Мой кабинет
            </RouterLink>
            <button class="btn-ghost text-sm w-full justify-center" @click="handleLogout; mobileOpen = false">
              Выйти
            </button>
          </template>
          <template v-else>
            <RouterLink to="/login" class="btn-ghost text-sm w-full justify-center" @click="mobileOpen = false">
              Войти
            </RouterLink>
            <RouterLink to="/events" class="btn-primary text-sm w-full justify-center" @click="mobileOpen = false">
              Зарегистрировать команду
            </RouterLink>
          </template>
        </div>
      </div>
    </Transition>
  </nav>
</template>

<style scoped>
.nav-link-active {
  color: hsl(var(--foreground)) !important;
}
</style>
