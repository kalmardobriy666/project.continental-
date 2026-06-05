import { api } from './client'
import type { Event } from '@/types'

export interface UpdateEventPayload {
  name?: string
  type?: Event['type']
  description?: string
  fullDescription?: string
  date?: string
  dateEnd?: string
  registrationDeadline?: string
  location?: string
  tracks?: Array<{ id?: string; name: string; description?: string; limit: number }>
}

export const eventsApi = {
  getAll():                        Promise<Event[]>   { return api.get('/events') },
  getBySlug(slug: string):         Promise<Event>     { return api.get(`/events/${slug}`) },
  create(data: unknown):           Promise<Event>     { return api.post('/events', data) },
  close(id: string):               Promise<void>      { return api.patch(`/events/${id}/close`) },
  open(id: string):                Promise<void>      { return api.patch(`/events/${id}/open`) },
  remove(id: string):              Promise<void>      { return api.delete(`/events/${id}`) },

  update(id: string, payload: UpdateEventPayload): Promise<Event> {
    return api.patch(`/events/${id}`, {
      name:                  payload.name,
      type:                  payload.type,
      description:           payload.description,
      full_description:      payload.fullDescription,
      date:                  payload.date,
      date_end:              payload.dateEnd,
      registration_deadline: payload.registrationDeadline,
      location:              payload.location,
      tracks:                payload.tracks,
    })
  },
}
