<script setup lang="ts">
import { computed, onMounted, shallowRef } from 'vue'
import { RouterLink } from 'vue-router'
import { useEventsStore } from '@/stores/events'
import DotGrid from '@/components/common/DotGrid.vue'
import StatCounter from '@/components/common/StatCounter.vue'
import EventCard from '@/components/events/EventCard.vue'
const STATS = { events: 12, teams: 480, satisfaction: 98, avgRegTime: 2 }

const eventsStore = useEventsStore()

const activeEvents = computed(() =>
  eventsStore.events
    .filter((e) => e.status === 'open' || e.status === 'few_spots')
    .slice(0, 3)
)

const mounted = shallowRef(false)
onMounted(() => {
  mounted.value = true
})
</script>

<template>
  <section
    class="relative flex min-h-[80vh] items-center overflow-hidden pt-24"
  >
    <DotGrid />

    <!-- Крутящийся логотип справа -->
    <div class="pointer-events-none absolute inset-0 hidden items-center justify-end pr-8 md:flex lg:pr-16">
      <div class="relative flex items-center justify-center" style="width: 520px; height: 520px">
        <!-- Фоновое свечение -->
        <div
          class="absolute inset-0 rounded-full"
          style="background: radial-gradient(circle, hsl(var(--primary) / 0.1) 0%, transparent 70%)"
        />
        <!-- Пунктирное вращающееся кольцо -->
        <div
          class="logo-ring absolute rounded-full border-2"
          style="inset: 10px; border-color: hsl(var(--primary) / 0.18); border-style: dashed"
        />
        <!-- Второе кольцо (обратное) -->
        <div
          class="logo-ring-reverse absolute rounded-full border"
          style="inset: 50px; border-color: hsl(var(--primary) / 0.1); border-style: dotted"
        />
        <!-- Логотип с медленным вращением -->
        <img
          src="/logo.png"
          alt="IT-Куб"
          class="logo-spin relative z-10 select-none"
          style="
            width: 480px;
            height: 480px;
            object-fit: contain;
            filter:
              drop-shadow(0 0 24px hsl(var(--primary) / 0.5))
              drop-shadow(0 0 64px hsl(var(--primary) / 0.25));
          "
          draggable="false"
        />
      </div>
    </div>

    <!-- Hero content -->
    <div class="relative z-10 mx-auto w-full max-w-7xl section-padding">
    <div class="flex max-w-2xl flex-col gap-6 stagger-children" :class="{ visible: mounted }">
      <!-- 1. Mono tag -->
      <span class="mono-tag stagger-item">ПЛАТФОРМА РЕГИСТРАЦИИ</span>

      <!-- 2. Heading -->
      <h1
        class="font-heading font-black leading-[1.05] tracking-tight stagger-item"
        style="font-size: clamp(32px, 7vw, 88px)"
      >
        <span style="color: hsl(var(--foreground))">Зарегистрируй свою</span><br />
        <span style="color: hsl(var(--primary))">команду.</span>
      </h1>

      <!-- 3. Subtitle -->
      <p
        class="font-body max-w-[400px] font-light leading-relaxed stagger-item"
        style="color: hsl(var(--muted))"
      >
        Единая платформа для IT-Куб хакатонов, соревнований и мастер-классов.
      </p>

      <!-- 4. CTAs -->
      <div class="flex flex-wrap items-center gap-4 stagger-item">
        <RouterLink to="/events" class="btn-primary">Смотреть события →</RouterLink>
        <RouterLink to="/about" class="btn-ghost">О платформе</RouterLink>
      </div>

      <!-- 5. Mini stats row -->
      <p class="font-body text-sm font-normal stagger-item" style="color: hsl(var(--muted))">
        12 событий проведено&nbsp;·&nbsp;480+ команд&nbsp;·&nbsp;3200+ участников
      </p>
    </div>
    </div>
  </section>

  <div
    class="w-full px-4 py-5 sm:px-16"
    style="
      background-color: hsl(var(--surface));
      border-top: 1px solid hsl(var(--border));
      border-bottom: 1px solid hsl(var(--border));
    "
  >
    <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-around gap-6">
      <!-- Stat 1 -->
      <div class="flex flex-1 min-w-[130px] justify-center">
        <StatCounter :value="STATS.events" label="Проведено событий" />
      </div>

      <!-- Divider -->
      <div class="hidden h-10 w-px sm:block" style="background-color: hsl(var(--border))" />

      <!-- Stat 2 -->
      <div class="flex flex-1 min-w-[130px] justify-center">
        <StatCounter :value="STATS.teams" label="Команд участвовало" suffix="+" />
      </div>

      <!-- Divider -->
      <div class="hidden h-10 w-px sm:block" style="background-color: hsl(var(--border))" />

      <!-- Stat 3 -->
      <div class="flex flex-1 min-w-[130px] justify-center">
        <StatCounter :value="STATS.satisfaction" label="Удовлетворённость" suffix="%" />
      </div>

      <!-- Divider -->
      <div class="hidden h-10 w-px sm:block" style="background-color: hsl(var(--border))" />

      <!-- Stat 4 -->
      <div class="flex flex-1 min-w-[130px] justify-center">
        <StatCounter :value="STATS.avgRegTime" label="Минуты на регистрацию" />
      </div>
    </div>
  </div>

  <section class="section-padding py-20">
    <div class="mx-auto max-w-6xl">
      <!-- Section header -->
      <div class="reveal mb-3">
        <h2
          class="font-heading text-4xl font-bold leading-tight md:text-5xl"
          style="color: hsl(var(--foreground))"
        >
          Активные события
        </h2>
      </div>
      <p class="reveal mb-10 font-body font-light" style="color: hsl(var(--muted))">
        Выбери событие и зарегистрируй команду прямо сейчас.
      </p>

      <!-- Events grid -->
      <div
        v-if="activeEvents.length > 0"
        class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        <EventCard
          v-for="event in activeEvents"
          :key="event.id"
          :event="event"
          class="reveal"
        />
      </div>

      <p v-else class="font-body" style="color: hsl(var(--muted))">
        Активных событий пока нет.
      </p>

      <!-- CTA link -->
      <div class="mt-10 flex justify-center">
        <RouterLink to="/events" class="btn-ghost">Все события →</RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
@keyframes slow-spin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}

.hex-rotate {
  animation: slow-spin 60s linear infinite;
  transform-origin: center;
}

/* Stagger entrance animation */
.stagger-children .stagger-item {
  opacity: 0;
  transform: translateY(24px);
  transition: opacity 0.55s ease, transform 0.55s ease;
}

.stagger-children.visible .stagger-item:nth-child(1) { opacity: 1; transform: none; transition-delay: 0.05s; }
.stagger-children.visible .stagger-item:nth-child(2) { opacity: 1; transform: none; transition-delay: 0.15s; }
.stagger-children.visible .stagger-item:nth-child(3) { opacity: 1; transform: none; transition-delay: 0.25s; }
.stagger-children.visible .stagger-item:nth-child(4) { opacity: 1; transform: none; transition-delay: 0.35s; }
.stagger-children.visible .stagger-item:nth-child(5) { opacity: 1; transform: none; transition-delay: 0.45s; }
</style>
