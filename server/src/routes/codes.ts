import { Router, Request, Response } from 'express'
import { query, queryOne } from '../db'
import { requireAdmin } from '../middleware/auth'
import { generateId, generateCode } from '../utils'

const router = Router()

router.get('/event/:eventId', requireAdmin, async (req: Request, res: Response) => {
  const codes = await query(
    `SELECT c.*, t.name AS team_name
     FROM invite_codes c
     LEFT JOIN teams t ON c.team_id = t.id
     WHERE c.event_id = $1
     ORDER BY c.created_at DESC`,
    [req.params.eventId]
  )
  res.json(codes)
})

router.post('/generate', requireAdmin, async (req: Request, res: Response) => {
  const { eventId, count, maxUses } = req.body as { eventId?: string; count?: number; maxUses?: number }

  if (!eventId) { res.status(400).json({ error: 'Укажите eventId' }); return }

  const n  = Math.min(Math.max(Number(count) || 1, 1), 50)
  const mu = Math.max(Number(maxUses) || 0, 0)
  const created = []

  for (let i = 0; i < n; i++) {
    const id   = generateId()
    const code = generateCode(8)
    await query(
      `INSERT INTO invite_codes (id, code, event_id, max_uses) VALUES ($1, $2, $3, $4)`,
      [id, code, eventId, mu]
    )
    created.push({ id, code, event_id: eventId, status: 'active', max_uses: mu, used_count: 0 })
  }

  res.status(201).json(created)
})

router.post('/manual', requireAdmin, async (req: Request, res: Response) => {
  const { eventId, code, maxUses } = req.body as { eventId?: string; code?: string; maxUses?: number }

  if (!eventId || !code) { res.status(400).json({ error: 'Укажите eventId и code' }); return }

  const clean = code.trim().toUpperCase()
  const mu    = Math.max(Number(maxUses) || 0, 0)

  const exists = await queryOne(`SELECT id FROM invite_codes WHERE code = $1`, [clean])
  if (exists) { res.status(409).json({ error: 'Такой код уже существует' }); return }

  const id = generateId()
  await query(
    `INSERT INTO invite_codes (id, code, event_id, max_uses) VALUES ($1, $2, $3, $4)`,
    [id, clean, eventId, mu]
  )

  res.status(201).json({ id, code: clean, event_id: eventId, status: 'active', max_uses: mu, used_count: 0 })
})

// Редактирование кода (строка кода и/или лимит использований)
router.patch('/:id', requireAdmin, async (req: Request, res: Response) => {
  const existing = await queryOne<{ id: string; status: string }>(`SELECT id, status FROM invite_codes WHERE id = $1`, [req.params.id])
  if (!existing) { res.status(404).json({ error: 'Код не найден' }); return }

  const { code, maxUses } = req.body as { code?: string; maxUses?: number }

  const fields: string[] = []
  const params: any[]    = []
  let i = 1

  if (code !== undefined) {
    const clean = code.trim().toUpperCase()
    if (!clean) { res.status(400).json({ error: 'Код не может быть пустым' }); return }
    const dup = await queryOne(`SELECT id FROM invite_codes WHERE code = $1 AND id != $2`, [clean, req.params.id])
    if (dup) { res.status(409).json({ error: 'Такой код уже существует' }); return }
    fields.push(`code = $${i++}`)
    params.push(clean)
  }

  if (maxUses !== undefined) {
    fields.push(`max_uses = $${i++}`)
    params.push(Math.max(Number(maxUses) || 0, 0))
  }

  if (!fields.length) { res.status(400).json({ error: 'Нет данных для обновления' }); return }

  params.push(req.params.id)
  await query(`UPDATE invite_codes SET ${fields.join(', ')} WHERE id = $${i}`, params)
  res.json({ message: 'Код обновлён' })
})

// Удаление — разрешено для любого кода
router.delete('/:id', requireAdmin, async (req: Request, res: Response) => {
  const code = await queryOne(`SELECT id FROM invite_codes WHERE id = $1`, [req.params.id])
  if (!code) { res.status(404).json({ error: 'Код не найден' }); return }
  await query(`DELETE FROM invite_codes WHERE id = $1`, [req.params.id])
  res.json({ message: 'Код удалён' })
})

export default router
