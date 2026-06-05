import { pool } from './db'
import { v4 as uuid } from 'uuid'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'

dotenv.config()

async function seed() {
  console.log('🌱 Заполнение базы данных тестовыми данными...')

  // Очищаем в правильном порядке (зависимости)
  await pool.query(`DELETE FROM invite_codes`)
  await pool.query(`DELETE FROM teams`)
  await pool.query(`DELETE FROM tracks`)
  await pool.query(`DELETE FROM events`)

  const events = [
    {
      id: uuid(), slug: 'hackathon-ai-2025',
      name: 'AI Hackathon 2025', type: 'hackathon',
      description: 'Соревнование по разработке AI-решений для реального бизнеса. 48 часов.',
      full_description: 'Интенсивное 48-часовое соревнование для команд, работающих с AI.',
      date: '2025-03-15', date_end: '2025-03-17',
      registration_deadline: '2025-03-10',
      location: 'IT-Куб, ул. Технологическая, 1',
      status: 'open', participants_public: true,
    },
    {
      id: uuid(), slug: 'web-championship-2025',
      name: 'Web Championship 2025', type: 'competition',
      description: 'Чемпионат по веб-разработке. Frontend, Backend и Fullstack треки.',
      full_description: 'Профессиональное соревнование по веб-разработке. 24 часа.',
      date: '2025-04-05', date_end: '2025-04-06',
      registration_deadline: '2025-03-28',
      location: 'Онлайн + IT-Куб',
      status: 'open', participants_public: true,
    },
    {
      id: uuid(), slug: 'devops-workshop-march',
      name: 'DevOps Workshop', type: 'workshop',
      description: 'Практический воркшоп по DevOps: Docker, Kubernetes, CI/CD.',
      full_description: 'Двухдневный воркшоп по современным DevOps-практикам.',
      date: '2025-03-22', date_end: '2025-03-23',
      registration_deadline: '2025-03-18',
      location: 'IT-Куб',
      status: 'few_spots', participants_public: false,
    },
  ]

  for (const e of events) {
    await pool.query(
      `INSERT INTO events (id, slug, name, type, description, full_description, date, date_end,
       registration_deadline, location, status, participants_public)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [e.id, e.slug, e.name, e.type, e.description, e.full_description,
       e.date, e.date_end, e.registration_deadline, e.location, e.status, e.participants_public]
    )
  }

  const tracks = [
    { id: uuid(), event_id: events[0].id, name: 'Machine Learning',    description: 'Задачи классификации', lim: 12, filled: 8 },
    { id: uuid(), event_id: events[0].id, name: 'Computer Vision',     description: 'Распознавание изображений', lim: 10, filled: 3 },
    { id: uuid(), event_id: events[0].id, name: 'NLP & Chatbots',      description: 'Обработка языка', lim: 8, filled: 8 },
    { id: uuid(), event_id: events[1].id, name: 'Frontend',            description: 'React, Vue и другие', lim: 15, filled: 9 },
    { id: uuid(), event_id: events[1].id, name: 'Backend',             description: 'API, базы данных', lim: 15, filled: 5 },
    { id: uuid(), event_id: events[1].id, name: 'Fullstack',           description: 'Полный цикл', lim: 10, filled: 7 },
    { id: uuid(), event_id: events[2].id, name: 'Docker & Containers', description: 'Контейнеризация', lim: 20, filled: 17 },
    { id: uuid(), event_id: events[2].id, name: 'Kubernetes',          description: 'Оркестрация', lim: 20, filled: 18 },
  ]

  for (const t of tracks) {
    const status = t.filled >= t.lim ? 'full' : t.filled / t.lim >= 0.75 ? 'few_spots' : 'open'
    await pool.query(
      `INSERT INTO tracks (id, event_id, name, description, lim, filled, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [t.id, t.event_id, t.name, t.description, t.lim, t.filled, status]
    )
  }

  const passwordHash = await bcrypt.hash('Qw3rty!9x', 10)
  const teamId = uuid()
  await pool.query(
    `INSERT INTO teams (id, name, captain_name, email, phone, event_id, track_id,
     status, invite_code, login, password_hash)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
    [
      teamId, 'NeuralForce', 'Алексей Петров', 'alexey@example.com', '+7 900 123-45-67',
      events[0].id, tracks[0].id, 'confirmed', 'ALPHA2025',
      'team_neuralforce_42', passwordHash,
    ]
  )

  await pool.query(
    `INSERT INTO invite_codes (id, code, event_id, team_id, status, used_at)
     VALUES ($1,$2,$3,$4,'used', NOW())`,
    [uuid(), 'ALPHA2025', events[0].id, teamId]
  )
  await pool.query(
    `INSERT INTO invite_codes (id, code, event_id) VALUES ($1,$2,$3), ($4,$5,$6)`,
    [uuid(), 'BETA1234', events[0].id, uuid(), 'GAMMA567', events[0].id]
  )
  await pool.query(
    `INSERT INTO invite_codes (id, code, event_id) VALUES ($1,$2,$3)`,
    [uuid(), 'WEB2025A', events[1].id]
  )

  console.log('✅ База данных заполнена')
  console.log(`👤 Капитан: team_neuralforce_42 / Qw3rty!9x`)
  console.log(`👑 Администратор: ${process.env.ADMIN_LOGIN ?? 'admin'} / ${process.env.ADMIN_PASSWORD ?? 'admin123'}`)
  await pool.end()
}

seed().catch((err) => {
  console.error('❌ Ошибка заполнения базы данных:', err)
  process.exit(1)
})
