<script setup lang="ts">
import { Mail, MapPin } from 'lucide-vue-next'
</script>

<template>
  <div class="min-h-screen pt-24 pb-20" style="background: hsl(var(--background))">
    <div class="mx-auto max-w-4xl px-6">

      <!-- Заголовок -->
      <div class="mb-12 text-center">
        <span class="mono-tag mb-4 inline-block">Связь с нами</span>
        <h1 class="font-heading mb-4 text-4xl font-bold" style="color: hsl(var(--foreground))">
          Контакты
        </h1>
        <p class="font-body mx-auto max-w-xl text-base leading-relaxed" style="color: hsl(var(--muted))">
          Если у Вас остались вопросы по деятельности Центра цифрового образования детей
          «IT-Куб», пишите на указанную почту.
        </p>
      </div>

      <div class="grid gap-6 md:grid-cols-2 mb-8">

        <!-- Email -->
        <div class="card-glass flex flex-col gap-4 p-6">
          <div
            class="flex h-11 w-11 items-center justify-center rounded-lg"
            style="background: hsl(var(--primary) / 0.12); color: hsl(var(--primary))"
          >
            <Mail :size="22" />
          </div>
          <div>
            <p class="font-heading text-xs font-semibold uppercase tracking-widest mb-1" style="color: hsl(var(--muted))">
              По почте
            </p>
            <a
              href="mailto:it-cube61@it-cube61.ru"
              class="font-mono text-base font-medium transition-opacity hover:opacity-75"
              style="color: hsl(var(--primary)); text-decoration: none"
            >
              it-cube61@it-cube61.ru
            </a>
          </div>
        </div>

        <!-- Адрес -->
        <div class="card-glass flex flex-col gap-4 p-6">
          <div
            class="flex h-11 w-11 items-center justify-center rounded-lg"
            style="background: hsl(var(--primary) / 0.12); color: hsl(var(--primary))"
          >
            <MapPin :size="22" />
          </div>
          <div>
            <p class="font-heading text-xs font-semibold uppercase tracking-widest mb-1" style="color: hsl(var(--muted))">
              Мы находимся
            </p>
            <p class="font-body text-base font-medium" style="color: hsl(var(--foreground))">
              Большая Садовая 53,<br />Ростов-на-Дону
            </p>
          </div>
        </div>

        <!-- Telegram -->
        <a
          href="https://t.me/itcuberostov"
          target="_blank"
          rel="noopener noreferrer"
          class="card-glass flex flex-col gap-4 p-6 transition-colors hover:border-[hsl(var(--primary)/0.4)]"
          style="text-decoration: none"
        >
          <div
            class="flex h-11 w-11 items-center justify-center rounded-lg"
            style="background: hsl(var(--primary) / 0.12)"
          >
            <img src="/telegram.svg" alt="Telegram" width="26" height="26" />
          </div>
          <div>
            <p class="font-heading text-xs font-semibold uppercase tracking-widest mb-1" style="color: hsl(var(--muted))">
              Telegram
            </p>
            <span class="font-mono text-base font-medium" style="color: hsl(var(--primary))">
              @itcuberostov
            </span>
          </div>
        </a>

        <!-- ВКонтакте -->
        <a
          href="https://vk.com/itcube.rostov"
          target="_blank"
          rel="noopener noreferrer"
          class="card-glass flex flex-col gap-4 p-6 transition-colors hover:border-[hsl(var(--primary)/0.4)]"
          style="text-decoration: none"
        >
          <div
            class="flex h-11 w-11 items-center justify-center rounded-lg"
            style="background: hsl(var(--primary) / 0.12)"
          >
            <img src="/vk-logo.svg" alt="ВКонтакте" width="26" height="26" />
          </div>
          <div>
            <p class="font-heading text-xs font-semibold uppercase tracking-widest mb-1" style="color: hsl(var(--muted))">
              ВКонтакте
            </p>
            <span class="font-mono text-base font-medium" style="color: hsl(var(--primary))">
              vk.com/itcube.rostov
            </span>
          </div>
        </a>

      </div>

      <!-- Яндекс Карта -->
      <div
        class="overflow-hidden rounded-xl border"
        style="border-color: hsl(var(--border))"
      >
        <iframe
          src="https://yandex.ru/map-widget/v1/org/it_cube/137238096301/?ll=39.714746%2C47.221908&z=15"
          width="100%"
          height="420"
          frameborder="0"
          allowfullscreen="true"
          style="display: block"
          title="IT-Куб на карте"
        />
      </div>

      <!-- Доп. подпись -->
      <p class="mt-6 text-center font-body text-sm" style="color: hsl(var(--muted))">
        Мы рады ответить на ваши вопросы в рабочее время
      </p>

    </div>
  </div>
</template>
