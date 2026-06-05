import { Router, Request, Response } from 'express'
import { query, queryOne } from '../db'
import { requireAdmin } from '../middleware/auth'
import { generateId, slugify, getTrackStatus } from '../utils'

const router = Router()

// Собираем полный объект события с треками
async function getEventWithTracks(id: string) {
  const event = await queryOne(
    `SELECT * FROM events WHERE id = $1`, [id]
  )
  if (!event) return null

  const tracks = await query(
    `SELECT * FROM tracks WHERE event_id = $1 ORDER BY name`, [id]
  )

  return { ...event, tracks }
}

router.get('/', async (_req: Request, res: Response) => {
  const events = await query(`SELECT * FROM events ORDER BY created_at DESC`)

  const result = await Promise.all(
    events.map(async (e) => {
      const tracks = await query(`SELECT * FROM tracks WHERE event_id = $1`, [e.id])
      return { ...e, tracks }
    })
  )

  res.json(result)
})

router.get('/:slug', async (req: Request, res: Response) => {
  const event = await queryOne(`SELECT * FROM events WHERE slug = $1`, [req.params.slug])
  if (!event) {
    res.status(404).json({ error: 'Событие не найдено' })
    return
  }
  const tracks = await query(`SELECT * FROM tracks WHERE event_id = $1 ORDER BY name`, [event.id])
  res.json({ ...event, tracks })
})

router.post('/', requireAdmin, async (req: Request, res: Response) => {
  const { name, type, description, full_description, date, date_end,
          registration_deadline, location, tracks } = req.body

  if (!name || !type || !description || !date || !tracks?.length) {
    res.status(400).json({ error: 'Заполните все обязательные поля' })
    return
  }

  const id = generateId()
  const slug = slugify(name) + '-' + id.slice(0, 4)

  await query(
    `INSERT INTO events (id, slug, name, type, description, full_description, date, date_end,
     registration_deadline, location, status, participants_public)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'open',true)`,
    [id, slug, name, type, description, full_description ?? null,
     date, date_end ?? null, registration_deadline ?? null, location ?? null]
  )

  for (const t of tracks as { name: string; description?: string; limit: number }[]) {
    await query(
      `INSERT INTO tracks (id, event_id, name, description, lim, filled, status)
       VALUES ($1,$2,$3,$4,$5,0,'open')`,
      [generateId(), id, t.name, t.description ?? null, t.limit]
    )
  }

  const created = await getEventWithTracks(id)
  res.status(201).json(created)
})

router.patch('/:id', requireAdmin, async (req: Request, res: Response) => {
  const { name, type, description, full_description, date, date_end,
          registration_deadline, location, tracks } = req.body

  const event = await queryOne(`SELECT id FROM events WHERE id = $1`, [req.params.id])
  if (!event) { res.status(404).json({ error: 'Событие не найдено' }); return }

  await query(
    `UPDATE events SET
       name                  = COALESCE($1, name),
       type                  = COALESCE($2, type),
       description           = COALESCE($3, description),
       full_description      = $4,
       date                  = COALESCE($5, date),
       date_end              = $6,
       registration_deadline = $7,
       location              = $8
     WHERE id = $9`,
    [name ?? null, type ?? null, description ?? null,
     full_description ?? null, date ?? null,
     date_end ?? null, registration_deadline ?? null, location ?? null,
     req.params.id]
  )

  if (tracks && Array.isArray(tracks)) {
    for (const t of tracks as { id?: string; name: string; description?: string; limit: number }[]) {
      if (t.id) {
        // Обновляем существующий трек
        await query(
          `UPDATE tracks SET name = $1, description = $2, lim = $3 WHERE id = $4 AND event_id = $5`,
          [t.name, t.description ?? null, t.limit, t.id, req.params.id]
        )
      } else {
        // Добавляем новый трек
        await query(
          `INSERT INTO tracks (id, event_id, name, description, lim, filled, status)
           VALUES ($1,$2,$3,$4,$5,0,'open')`,
          [generateId(), req.params.id, t.name, t.description ?? null, t.limit]
        )
      }
    }
  }

  const updated = await getEventWithTracks(req.params.id)
  res.json(updated)
})

router.patch('/:id/close', requireAdmin, async (req: Request, res: Response) => {
  const event = await queryOne(`SELECT id FROM events WHERE id = $1`, [req.params.id])
  if (!event) {
    res.status(404).json({ error: 'Событие не найдено' })
    return
  }

  await query(`UPDATE events SET status = 'closed' WHERE id = $1`, [req.params.id])
  res.json({ message: 'Регистрация закрыта' })
})

router.patch('/:id/open', requireAdmin, async (req: Request, res: Response) => {
  const event = await queryOne(`SELECT id FROM events WHERE id = $1`, [req.params.id])
  if (!event) {
    res.status(404).json({ error: 'Событие не найдено' })
    return
  }

  await query(`UPDATE events SET status = 'open' WHERE id = $1`, [req.params.id])
  res.json({ message: 'Регистрация открыта' })
})

router.delete('/:id', requireAdmin, async (req: Request, res: Response) => {
  await query(`DELETE FROM events WHERE id = $1`, [req.params.id])
  res.json({ message: 'Событие удалено' })
})

export default router
