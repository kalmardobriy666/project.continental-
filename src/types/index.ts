export type EventStatus = 'open' | 'few_spots' | 'closed' | 'upcoming'
export type EventType = 'hackathon' | 'competition' | 'workshop' | 'masterclass'
export type TeamStatus = 'pending' | 'confirmed' | 'rejected'
export type TrackStatus = 'open' | 'few_spots' | 'full'
export type UserRole = 'captain' | 'admin'
export type InviteCodeStatus = 'active' | 'used' | 'expired'

export interface Track {
  id: string
  name: string
  description?: string
  limit: number
  filled: number
  status: TrackStatus
}

export interface Event {
  id: string
  slug: string
  name: string
  type: EventType
  description: string
  fullDescription?: string
  date: string
  dateEnd?: string
  registrationDeadline?: string
  location?: string
  status: EventStatus
  tracks: Track[]
  participantsPublic: boolean
  createdAt: string
}

export interface Team {
  id: string
  name: string
  captainName: string
  email: string
  phone: string
  eventId: string
  eventName: string
  trackId: string
  trackName: string
  status: TeamStatus
  inviteCode?: string
  login?: string
  password?: string
  registeredAt: string
}

export interface InviteCode {
  id: string
  code: string
  eventId: string
  teamId?: string
  status: InviteCodeStatus
  maxUses: number
  usedCount: number
  createdAt: string
  usedAt?: string
}

export interface TeamMember {
  id: string
  teamId: string
  fullName: string
  createdAt: string
}

export interface AdminUser {
  id: string
  login: string
  role: 'admin'
}

export interface CaptainSession {
  teamId: string
  teamName: string
  login: string
  role: 'captain'
}

export type AuthSession = AdminUser | CaptainSession | null

export interface RegistrationFormData {
  trackId: string
  teamName: string
  captainName: string
  email: string
  phone: string
  inviteCode: string
}

export interface LoginFormData {
  login: string
  password: string
}

export type EventTypeFilter = 'all' | EventType

export function getTrackStatus(track: Track): TrackStatus {
  const ratio = track.filled / track.limit
  if (ratio >= 1) return 'full'
  if (ratio >= 0.75) return 'few_spots'
  return 'open'
}

export function getEventStatus(event: Event): EventStatus {
  return event.status
}

export function getProgressColor(filled: number, limit: number): string {
  const ratio = filled / limit
  if (ratio >= 1) return 'hsl(var(--danger))'
  if (ratio >= 0.75) return 'hsl(var(--warning))'
  return 'hsl(var(--success))'
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'short',
  })
}

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  hackathon: 'ХАКАТОН',
  competition: 'СОРЕВНОВАНИЕ',
  workshop: 'ВОРКШОП',
  masterclass: 'МАСТЕР-КЛАСС',
}

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  open: 'Регистрация открыта',
  few_spots: 'Мало мест',
  closed: 'Регистрация закрыта',
  upcoming: 'Скоро',
}

export const TEAM_STATUS_LABELS: Record<TeamStatus, string> = {
  pending: 'На проверке',
  confirmed: 'Подтверждена',
  rejected: 'Отклонена',
}
