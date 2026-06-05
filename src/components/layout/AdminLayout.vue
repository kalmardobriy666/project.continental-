<script setup lang="ts">
import { shallowRef } from 'vue'
import { Menu } from 'lucide-vue-next'
import AdminSidebar from './AdminSidebar.vue'

const sidebarOpen = shallowRef(false)
</script>

<template>
  <div
    class="flex min-h-screen"
    style="background: hsl(var(--background)); color: hsl(var(--foreground));"
  >
    <!-- Оверлей (мобильные) -->
    <Transition
      enter-active-class="transition-opacity duration-200"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-200"
      leave-to-class="opacity-0"
    >
      <div
        v-if="sidebarOpen"
        class="fixed inset-0 z-20 lg:hidden"
        style="background: rgba(0,0,0,0.6)"
        @click="sidebarOpen = false"
      />
    </Transition>

    <!-- Сайдбар -->
    <aside
      class="fixed inset-y-0 left-0 z-30 transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen shrink-0"
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'"
    >
      <AdminSidebar @close="sidebarOpen = false" />
    </aside>

    <!-- Основное содержимое -->
    <div class="flex flex-1 flex-col min-w-0 overflow-hidden">
      <!-- Шапка на мобильных -->
      <header
        class="flex items-center gap-4 border-b px-4 py-3 lg:hidden"
        style="background: hsl(var(--surface)); border-color: hsl(var(--border));"
      >
        <button
          style="color: hsl(var(--muted))"
          @click="sidebarOpen = true"
        >
          <Menu :size="20" />
        </button>
        <span class="font-heading text-sm" style="color: hsl(var(--foreground));">IT-КУБ</span>
      </header>

      <slot />
    </div>
  </div>
</template>
