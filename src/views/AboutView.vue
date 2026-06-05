<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { Cpu, Users, Trophy, BookOpen, Code2, Rocket } from 'lucide-vue-next'

const activities = [
  {
    icon: Trophy,
    title: 'Хакатоны',
    desc: 'Командные соревнования по разработке продуктов за ограниченное время.',
  },
  {
    icon: Code2,
    title: 'Олимпиады',
    desc: 'Индивидуальные и командные состязания по программированию и информатике.',
  },
  {
    icon: BookOpen,
    title: 'Мастер-классы',
    desc: 'Практические занятия от специалистов IT-индустрии.',
  },
  {
    icon: Cpu,
    title: 'Проектная работа',
    desc: 'Разработка реальных цифровых решений для бизнеса и социальной сферы.',
  },
  {
    icon: Users,
    title: 'Командная работа',
    desc: 'Обучение работе в команде, распределению задач и Agile-методологиям.',
  },
  {
    icon: Rocket,
    title: 'Карьерный старт',
    desc: 'Портфолио, рекомендации от экспертов и связи с работодателями.',
  },
]

const steps = [
  {
    title: 'Выберите событие',
    desc: 'Перейдите в раздел «События» и найдите подходящий хакатон, олимпиаду или мастер-класс.',
  },
  {
    title: 'Зарегистрируйте команду',
    desc: 'Заполните заявку с данными команды и выберите направление (трек).',
  },
  {
    title: 'Получите данные для входа',
    desc: 'После регистрации вы получите логин, пароль и инвайт-код для членов команды.',
  },
  {
    title: 'Участвуйте и побеждайте',
    desc: 'Следите за статусом заявки в личном кабинете и готовьтесь к мероприятию.',
  },
]
</script>

<template>
  <div class="min-h-screen pt-24 pb-20" style="background: hsl(var(--background))">
    <div class="mx-auto max-w-4xl px-6">

      <!-- Шапка -->
      <div class="mb-16 text-center">
        <div class="mb-6 flex justify-center">
          <img
            src="/logo.png"
            alt="IT-Куб"
            class="h-24 w-auto object-contain"
            style="filter: drop-shadow(0 0 24px hsl(var(--primary) / 0.4))"
          />
        </div>
        <span class="mono-tag mb-4 inline-block">О платформе</span>
        <h1 class="font-heading mb-4 text-4xl font-bold" style="color: hsl(var(--foreground))">
          Центр цифрового образования<br />
          <span style="color: hsl(var(--primary))">«IT-Куб»</span>
        </h1>
        <p class="font-body mx-auto max-w-2xl text-base leading-relaxed" style="color: hsl(var(--muted))">
          IT-Куб — федеральный проект по развитию цифровых компетенций школьников.
          Мы проводим хакатоны, соревнования и мастер-классы, где участники решают
          реальные технологические задачи и прокачивают навыки будущего.
        </p>
      </div>

      <!-- Что мы делаем -->
      <section class="mb-16">
        <h2 class="font-heading mb-8 text-center text-2xl font-bold" style="color: hsl(var(--foreground))">
          Что мы делаем
        </h2>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="item in activities"
            :key="item.title"
            class="card-glass flex flex-col gap-3 p-5"
          >
            <div
              class="flex h-10 w-10 items-center justify-center rounded-lg"
              style="background: hsl(var(--primary) / 0.12); color: hsl(var(--primary))"
            >
              <component :is="item.icon" :size="20" />
            </div>
            <div>
              <p class="font-heading text-sm font-bold" style="color: hsl(var(--foreground))">
                {{ item.title }}
              </p>
              <p class="font-body mt-1 text-xs leading-relaxed" style="color: hsl(var(--muted))">
                {{ item.desc }}
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- Как принять участие -->
      <section class="mb-16">
        <h2 class="font-heading mb-8 text-center text-2xl font-bold" style="color: hsl(var(--foreground))">
          Как принять участие
        </h2>
        <div class="flex flex-col">
          <div v-for="(step, i) in steps" :key="i" class="flex gap-5">
            <div class="flex flex-col items-center">
              <div
                class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-heading text-sm font-bold"
                style="background: hsl(var(--primary) / 0.15); color: hsl(var(--primary)); border: 1px solid hsl(var(--primary) / 0.3)"
              >
                {{ i + 1 }}
              </div>
              <div
                v-if="i < steps.length - 1"
                class="my-1 w-px flex-1"
                style="background: hsl(var(--border))"
              />
            </div>
            <div class="pb-8">
              <p class="font-heading text-sm font-bold" style="color: hsl(var(--foreground))">
                {{ step.title }}
              </p>
              <p class="font-body mt-1 text-xs leading-relaxed" style="color: hsl(var(--muted))">
                {{ step.desc }}
              </p>
            </div>
          </div>
        </div>
      </section>

      <!-- CTA -->
      <div class="card-glass flex flex-col items-center gap-4 px-8 py-10 text-center">
        <Rocket :size="36" style="color: hsl(var(--primary))" />
        <h3 class="font-heading text-xl font-bold" style="color: hsl(var(--foreground))">
          Готовы участвовать?
        </h3>
        <p class="font-body max-w-md text-sm" style="color: hsl(var(--muted))">
          Выберите событие и зарегистрируйте свою команду прямо сейчас.
        </p>
        <RouterLink to="/events" class="btn-primary mt-2">Смотреть события →</RouterLink>
      </div>

    </div>
  </div>
</template>
