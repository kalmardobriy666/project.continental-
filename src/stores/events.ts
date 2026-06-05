import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Event, EventTypeFilter } from '@/types'
import { eventsApi, type UpdateEventPayload } from '@/api/events'

export const useEventsStore = defineStore('events', () => {
  const events      = ref<Event[]>([])
  const loading     = ref(false)
  const error       = ref<string | null>(null)
  const activeFilter = ref<EventTypeFilter>('all')

  const filteredEvents = computed(() => {
    if (activeFilter.value === 'all') return events.value
    return events.value.filter((e) => e.type === activeFilter.value)
  })

  const activeEvents = computed(() =>
    events.value.filter((e) => e.status === 'open' || e.status === 'few_spots'),
  )

  async function fetchEvents() {
    loading.value = true
    error.value   = null
    try {
      // API возвращает snake_case — нормализуем в camelCase
      const raw = await eventsApi.getAll()
      events.value = raw.map(normalizeEvent)
    } catch (e: any) {
      error.value = e.message ?? 'Ошибка загрузки событий'
    } finally {
      loading.value = false
    }
  }

  async function fetchEventBySlug(slug: string): Promise<Event | null> {
    try {
      const raw = await eventsApi.getBySlug(slug)
      return normalizeEvent(raw)
    } catch {
      return null
    }
  }

  function getEventBySlug(slug: string): Event | undefined {
    return events.value.find((e) => e.slug === slug)
  }

  function getEventById(id: string): Event | undefined {
    return events.value.find((e) => e.id === id)
  }

  function setFilter(filter: EventTypeFilter) {
    activeFilter.value = filter
  }

  async function addEvent(payload: {
    name: string; type: Event['type']; description: string
    fullDescription?: string; date: string; dateEnd?: string
    registrationDeadline?: string; location?: string
    tracks: Array<{ name: string; description?: string; limit: number }>
  }): Promise<Event> {
    const raw = await eventsApi.create({
      name: payload.name, type: payload.type, description: payload.description,
      full_description: payload.fullDescription,
      date: payload.date, date_end: payload.dateEnd,
      registration_deadline: payload.registrationDeadline,
      location: payload.location,
      tracks: payload.tracks,
    })
    const ev = normalizeEvent(raw)
    events.value.unshift(ev)
    return ev
  }

  async function updateEvent(eventId: string, payload: UpdateEventPayload): Promise<void> {
    const raw = await eventsApi.update(eventId, payload)
    const ev = normalizeEvent(raw)
    const idx = events.value.findIndex((e) => e.id === eventId)
    if (idx !== -1) events.value[idx] = ev
    else events.value.unshift(ev)
  }

  async function closeRegistration(eventId: string) {
    await eventsApi.close(eventId)
    const ev = events.value.find((e) => e.id === eventId)
    if (ev) ev.status = 'closed'
  }

  async function openRegistration(eventId: string) {
    await eventsApi.open(eventId)
    const ev = events.value.find((e) => e.id === eventId)
    if (ev) ev.status = 'open'
  }

  return {
    events, loading, error, activeFilter,
    filteredEvents, activeEvents,
    fetchEvents, fetchEventBySlug,
    getEventBySlug, getEventById,
    setFilter, addEvent, updateEvent, closeRegistration, openRegistration,
  }
})

/** Нормализует snake_case ответ сервера → camelCase Event */
function normalizeEvent(raw: any): Event {
  return {
    id:                   raw.id,
    slug:                 raw.slug,
    name:                 raw.name,
    type:                 raw.type,
    description:          raw.description,
    fullDescription:      raw.full_description ?? undefined,
    date:                 raw.date?.split('T')[0] ?? raw.date,
    dateEnd:              raw.date_end?.split('T')[0] ?? undefined,
    registrationDeadline: raw.registration_deadline?.split('T')[0] ?? undefined,
    location:             raw.location ?? undefined,
    status:               raw.status,
    participantsPublic:   raw.participants_public ?? true,
    createdAt:            raw.created_at?.split('T')[0] ?? raw.created_at,
    tracks: (raw.tracks ?? []).map((t: any) => ({
      id:          t.id,
      name:        t.name,
      description: t.description ?? undefined,
      limit:       t.lim ?? t.limit,
      filled:      t.filled,
      status:      t.status,
    })),
  }
}
