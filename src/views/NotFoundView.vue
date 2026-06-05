<script setup lang="ts">
import { RouterLink } from 'vue-router'
import DotGrid from '@/components/common/DotGrid.vue'
</script>

<template>
  <div
    class="relative flex min-h-screen items-center justify-center overflow-hidden"
    style="background: hsl(var(--background)); color: hsl(var(--foreground));"
  >
    <!-- Dot grid background -->
    <DotGrid class="absolute inset-0 z-0 opacity-30" />

    <!-- Radial glow behind the 404 -->
    <div
      class="pointer-events-none absolute inset-0 z-0 flex items-center justify-center"
      aria-hidden="true"
    >
      <div
        class="rounded-full blur-3xl"
        style="
          width: 600px;
          height: 400px;
          background: radial-gradient(
            ellipse at center,
            hsl(var(--primary) / 0.15) 0%,
            transparent 70%
          );
        "
      />
    </div>

    <!-- Content -->
    <div class="relative z-10 flex flex-col items-center justify-center text-center px-6">
      <!-- 404 number -->
      <span
        class="font-heading font-black leading-none select-none"
        style="
          font-size: clamp(80px, 18vw, 120px);
          color: hsl(var(--primary));
          text-shadow:
            0 0 40px hsl(var(--primary) / 0.6),
            0 0 80px hsl(var(--primary) / 0.3),
            0 0 120px hsl(var(--primary) / 0.15);
          letter-spacing: -0.04em;
        "
        aria-label="404"
      >
        404
      </span>

      <!-- Title -->
      <h1
        class="font-heading text-2xl font-bold mt-4 mb-3"
        style="color: hsl(var(--foreground));"
      >
        Страница не найдена
      </h1>

      <!-- Description -->
      <p
        class="font-body text-base max-w-sm leading-relaxed mb-8"
        style="color: hsl(var(--muted));"
      >
        Кажется, этой страницы не существует. Возможно, она была удалена или вы ввели неверный адрес.
      </p>

      <!-- Back home button -->
      <RouterLink to="/" class="btn-primary font-body font-semibold flex items-center gap-2">
        <span aria-hidden="true">←</span>
        На главную
      </RouterLink>

    </div>
  </div>
</template>
