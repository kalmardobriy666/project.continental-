import { v4 as uuid } from 'uuid'

export function generateId(): string {
  return uuid()
}

export function generateCode(length = 8): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

export function generateOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000))
}

export function generateLogin(teamName: string): string {
  const slug = teamName
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^a-z0-9_]/g, '')
    .substring(0, 12)
  return `team_${slug}_${Math.floor(Math.random() * 100)}`
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .trim()
}

export function getTrackStatus(filled: number, lim: number): string {
  const ratio = filled / lim
  if (ratio >= 1) return 'full'
  if (ratio >= 0.75) return 'few_spots'
  return 'open'
}

/** Экспорт команд в CSV */
export function teamsToCSV(teams: any[]): string {
  const headers = ['ID', 'Команда', 'Капитан', 'Email', 'Телефон', 'Событие', 'Трек', 'Статус', 'Дата регистрации']
  const rows = teams.map((t) => [
    t.id, t.name, t.captain_name, t.email, t.phone,
    t.event_name ?? '', t.track_name ?? '', t.status,
    new Date(t.registered_at).toLocaleDateString('ru-RU'),
  ].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
  return [headers.join(','), ...rows].join('\n')
}
