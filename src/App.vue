<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useEventsStore } from '@/stores/events'
import TheNavbar from '@/components/layout/TheNavbar.vue'

const route       = useRoute()
const auth        = useAuthStore()
const eventsStore = useEventsStore()

const isAdminRoute   = computed(() => route.path.startsWith('/admin'))
const isCaptainRoute = computed(() => route.path.startsWith('/cabinet'))
const showNavbar     = computed(() => !isAdminRoute.value && !isCaptainRoute.value)

onMounted(async () => {
  auth.restoreSession()      // JWT из localStorage
  await eventsStore.fetchEvents()  // сразу грузим события
})
</script>

<template>
  <div class="min-h-screen" style="background: hsl(var(--background))">
    <TheNavbar v-if="showNavbar" />
    <router-view />
  </div>
</template>
