import { Router, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { query, queryOne } from '../db'
import { requireAdmin, requireAuth, requireCaptain } from '../middleware/auth'
import { generateId, generateCode, generateLogin, getTrackStatus, teamsToCSV } from '../utils'

const router = Router()

// Списать одно использование инвайт-кода; если лимит исчерпан — ставит status='used'
async function consumeInviteCode(codeId: string, teamId: string, currentUsedCount: number, maxUses: number) {
  const newUsedCount = currentUsedCount + 1
  const exhausted    = maxUses > 0 && newUsedCount >= maxUses

  if (exhausted) {
    await query(
      `UPDATE invite_codes SET used_count = $1, status = 'used', team_id = $2, used_at = NOW() WHERE id = $3`,
      [newUsedCount, teamId, codeId]
    )
  } else {
    await query(
      `UPDATE invite_codes SET used_count = $1 WHERE id = $2`,
      [newUsedCount, codeId]
    )
  }
}

router.get('/', requireAdmin, async (req: Request, res: Response) => {
  const { eventId, status, search } = req.query as Record<string, string>

  let sql = `
    SELECT t.*, e.name AS event_name, tr.name AS track_name
    FROM teams t
    LEFT JOIN events e ON t.event_id = e.id
    LEFT JOIN tracks tr ON t.track_id = tr.id
    WHERE 1=1
  `
  const params: any[] = []
  let i = 1

  if (eventId) { sql += ` AND t.event_id = $${i++}`; params.push(eventId) }
  if (status)  { sql += ` AND t.status = $${i++}`;   params.push(status) }
  if (search)  {
    sql += ` AND (t.name ILIKE $${i} OR t.captain_name ILIKE $${i} OR t.email ILIKE $${i})`
    params.push(`%${search}%`); i++
  }

  sql += ` ORDER BY t.registered_at DESC`

  const teams = await query(sql, params)
  res.json(teams)
})

// Обновить личные данные капитана (captainName, phone) во всех его командах
router.patch('/me', requireCaptain, async (req: Request, res: Response) => {
  const { captainName, phone } = req.body as { captainName?: string; phone?: string }

  const fields: string[] = []
  const params: any[]    = []
  let i = 1

  if (captainName?.trim()) { fields.push(`captain_name = $${i++}`); params.push(captainName.trim()) }
  if (phone?.trim())        { fields.push(`phone = $${i++}`);        params.push(phone.trim()) }

  if (!fields.length) { res.status(400).json({ error: 'Нет данных для обновления' }); return }

  params.push(req.user!.login)
  await query(`UPDATE teams SET ${fields.join(', ')} WHERE login = $${i}`, params)
  res.json({ message: 'Данные обновлены' })
})

// Сменить пароль капитана (старый пароль + новый)
router.post('/me/change-password', requireCaptain, async (req: Request, res: Response) => {
  const { oldPassword, newPassword } = req.body as { oldPassword?: string; newPassword?: string }

  if (!oldPassword?.trim() || !newPassword?.trim()) {
    res.status(400).json({ error: 'Укажите старый и новый пароль' }); return
  }
  if (newPassword.length < 6) {
    res.status(400).json({ error: 'Новый пароль должен содержать минимум 6 символов' }); return
  }

  const team = await queryOne<{ password_hash: string }>(
    `SELECT password_hash FROM teams WHERE login = $1 LIMIT 1`, [req.user!.login]
  )
  if (!team) { res.status(404).json({ error: 'Аккаунт не найден' }); return }

  const valid = await bcrypt.compare(oldPassword, team.password_hash)
  if (!valid) { res.status(401).json({ error: 'Неверный старый пароль' }); return }

  const hash = await bcrypt.hash(newPassword, 10)
  await query(`UPDATE teams SET password_hash = $1 WHERE login = $2`, [hash, req.user!.login])
  res.json({ message: 'Пароль изменён' })
})

// Все команды текущего капитана (по логину из JWT)
router.get('/me', requireCaptain, async (req: Request, res: Response) => {
  const teams = await query(
    `SELECT t.*, e.name AS event_name, tr.name AS track_name
     FROM teams t
     LEFT JOIN events e ON t.event_id = e.id
     LEFT JOIN tracks tr ON t.track_id = tr.id
     WHERE t.login = $1
     ORDER BY t.registered_at DESC`,
    [req.user!.login]
  )
  res.json(teams.map((t: any) => { const { password_hash, ...safe } = t; return safe }))
})

// Присоединиться к мероприятию (существующий капитан)
router.post('/join', requireCaptain, async (req: Request, res: Response) => {
  const { eventId, trackId, inviteCode } = req.body
  const captainLogin = req.user!.login!

  if (!eventId || !trackId || !inviteCode) {
    res.status(400).json({ error: 'Укажите мероприятие, направление и код приглашения' })
    return
  }

  // Берём данные капитана из существующей команды
  const existing = await queryOne<any>(
    `SELECT name, captain_name, email, phone, password_hash FROM teams WHERE login = $1 LIMIT 1`,
    [captainLogin]
  )
  if (!existing) { res.status(404).json({ error: 'Аккаунт не найден' }); return }

  // Уже зарегистрирован на это мероприятие?
  const duplicate = await queryOne(
    `SELECT id FROM teams WHERE login = $1 AND event_id = $2`,
    [captainLogin, eventId]
  )
  if (duplicate) { res.status(409).json({ error: 'Вы уже зарегистрированы на это мероприятие' }); return }

  // Проверяем код
  const codeRecord = await queryOne<{ id: string; status: string; event_id: string; max_uses: number; used_count: number }>(
    `SELECT id, status, event_id, max_uses, used_count FROM invite_codes WHERE code = $1`,
    [inviteCode.trim().toUpperCase()]
  )
  if (!codeRecord) { res.status(400).json({ error: 'Код приглашения не найден' }); return }
  if (codeRecord.event_id !== eventId) { res.status(400).json({ error: 'Код не подходит для этого мероприятия' }); return }
  if (codeRecord.status !== 'active') { res.status(409).json({ error: 'Код уже использован или недействителен' }); return }
  if (codeRecord.max_uses > 0 && codeRecord.used_count >= codeRecord.max_uses) {
    res.status(409).json({ error: 'Лимит использований кода исчерпан' }); return
  }

  // Проверяем трек
  const track = await queryOne<{ id: string; lim: number; filled: number; status: string }>(
    `SELECT * FROM tracks WHERE id = $1 AND event_id = $2`, [trackId, eventId]
  )
  if (!track) { res.status(404).json({ error: 'Направление не найдено' }); return }
  if (track.filled >= track.lim) { res.status(409).json({ error: 'В этом направлении нет свободных мест' }); return }

  // Проверяем событие
  const event = await queryOne<{ status: string }>(`SELECT status FROM events WHERE id = $1`, [eventId])
  if (!event || event.status === 'closed') { res.status(409).json({ error: 'Регистрация на это мероприятие закрыта' }); return }

  const id       = generateId()
  const teamCode = generateCode(8)

  await query(
    `INSERT INTO teams (id, name, captain_name, email, phone, event_id, track_id,
     status, invite_code, login, password_hash)
     VALUES ($1,$2,$3,$4,$5,$6,$7,'pending',$8,$9,$10)`,
    [id, existing.name, existing.captain_name, existing.email, existing.phone,
     eventId, trackId, teamCode, captainLogin, existing.password_hash]
  )

  await consumeInviteCode(codeRecord.id, id, codeRecord.used_count, codeRecord.max_uses)

  const newFilled = track.filled + 1
  const newStatus = getTrackStatus(newFilled, track.lim)
  await query(`UPDATE tracks SET filled = $1, status = $2 WHERE id = $3`, [newFilled, newStatus, trackId])

  const allTracks = await query<{ filled: number; lim: number }>(
    `SELECT filled, lim FROM tracks WHERE event_id = $1`, [eventId]
  )
  const totalFree   = allTracks.reduce((s, t) => s + (t.lim - t.filled), 0)
  const totalFilled = allTracks.reduce((s, t) => s + t.filled, 0)
  const totalLimit  = allTracks.reduce((s, t) => s + t.lim, 0)
  if (totalFree === 0) {
    await query(`UPDATE events SET status = 'closed' WHERE id = $1`, [eventId])
  } else if (totalFilled / totalLimit >= 0.75) {
    await query(`UPDATE events SET status = 'few_spots' WHERE id = $1`, [eventId])
  }

  res.status(201).json({ id })
})

// Отправить OTP на email капитана для верификации при регистрации
router.post('/email-otp/send', async (req: Request, res: Response) => {
  const { email } = req.body as { email?: string }
  if (!email?.trim()) { res.status(400).json({ error: 'Укажите email' }); return }

  const { sendOtp } = await import('../mailer')
  const { generateId, generateOtp } = await import('../utils')

  const otp       = generateOtp()
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000)

  await query(`DELETE FROM otp_codes WHERE login = $1`, [email.trim().toLowerCase()])
  await query(
    `INSERT INTO otp_codes (id, login, code, expires_at) VALUES ($1, $2, $3, $4)`,
    [generateId(), email.trim().toLowerCase(), otp, expiresAt],
  )
  await sendOtp(email.trim(), otp)
  res.json({ message: 'Код отправлен на email' })
})

// Проверить OTP email
router.post('/email-otp/verify', async (req: Request, res: Response) => {
  const { email, code } = req.body as { email?: string; code?: string }
  if (!email?.trim() || !code?.trim()) { res.status(400).json({ error: 'Укажите email и код' }); return }

  const record = await queryOne<{ id: string; code: string; expires_at: string; used: boolean }>(
    `SELECT * FROM otp_codes WHERE login = $1 AND used = false ORDER BY expires_at DESC LIMIT 1`,
    [email.trim().toLowerCase()],
  )
  if (!record) { res.status(400).json({ error: 'Код не найден. Запросите новый.' }); return }
  if (new Date(record.expires_at) < new Date()) { res.status(400).json({ error: 'Код истёк. Запросите новый.' }); return }
  if (record.code !== code.trim()) { res.status(400).json({ error: 'Неверный код' }); return }

  await query(`UPDATE otp_codes SET used = true WHERE id = $1`, [record.id])
  res.json({ ok: true })
})

router.get('/export', requireAdmin, async (req: Request, res: Response) => {
  const { eventId } = req.query as Record<string, string>

  let sql = `
    SELECT t.*, e.name AS event_name, tr.name AS track_name
    FROM teams t
    LEFT JOIN events e ON t.event_id = e.id
    LEFT JOIN tracks tr ON t.track_id = tr.id
  `
  const params: any[] = []
  if (eventId) { sql += ` WHERE t.event_id = $1`; params.push(eventId) }
  sql += ` ORDER BY t.registered_at DESC`

  const teams = await query(sql, params)
  const csv = teamsToCSV(teams)

  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', 'attachment; filename="teams.csv"')
  res.send('﻿' + csv)
})

router.post('/register', async (req: Request, res: Response) => {
  const { teamName, captainName, email, phone, eventId, trackId, inviteCode } = req.body

  if (!teamName || !captainName || !email || !phone || !eventId || !trackId || !inviteCode) {
    res.status(400).json({ error: 'Заполните все обязательные поля, включая код приглашения' })
    return
  }

  const codeRecord = await queryOne<{ id: string; status: string; event_id: string; max_uses: number; used_count: number }>(
    `SELECT id, status, event_id, max_uses, used_count FROM invite_codes WHERE code = $1`, [inviteCode.trim().toUpperCase()]
  )
  if (!codeRecord) { res.status(400).json({ error: 'Код приглашения не найден' }); return }
  if (codeRecord.event_id !== eventId) { res.status(400).json({ error: 'Код приглашения не подходит для этого мероприятия' }); return }
  if (codeRecord.status !== 'active') { res.status(409).json({ error: 'Код приглашения уже использован или недействителен' }); return }
  if (codeRecord.max_uses > 0 && codeRecord.used_count >= codeRecord.max_uses) {
    res.status(409).json({ error: 'Лимит использований кода исчерпан' }); return
  }

  const track = await queryOne<{ id: string; lim: number; filled: number; status: string }>(
    `SELECT * FROM tracks WHERE id = $1 AND event_id = $2`, [trackId, eventId]
  )
  if (!track) { res.status(404).json({ error: 'Трек не найден' }); return }
  if (track.filled >= track.lim) { res.status(409).json({ error: 'В этом треке нет свободных мест' }); return }

  const event = await queryOne<{ status: string }>(`SELECT status FROM events WHERE id = $1`, [eventId])
  if (!event || event.status === 'closed') { res.status(409).json({ error: 'Регистрация на это событие закрыта' }); return }

  const id       = generateId()
  const login    = generateLogin(teamName)
  const password = generateCode(10)
  const hash     = await bcrypt.hash(password, 10)
  const teamCode = generateCode(8)

  await query(
    `INSERT INTO teams (id, name, captain_name, email, phone, event_id, track_id,
     status, invite_code, login, password_hash)
     VALUES ($1,$2,$3,$4,$5,$6,$7,'pending',$8,$9,$10)`,
    [id, teamName, captainName, email, phone, eventId, trackId, teamCode, login, hash]
  )

  await consumeInviteCode(codeRecord.id, id, codeRecord.used_count, codeRecord.max_uses)

  const newFilled = track.filled + 1
  const newStatus = getTrackStatus(newFilled, track.lim)
  await query(`UPDATE tracks SET filled = $1, status = $2 WHERE id = $3`, [newFilled, newStatus, trackId])

  const allTracks = await query<{ filled: number; lim: number }>(
    `SELECT filled, lim FROM tracks WHERE event_id = $1`, [eventId]
  )
  const totalFree   = allTracks.reduce((s, t) => s + (t.lim - t.filled), 0)
  const totalFilled = allTracks.reduce((s, t) => s + t.filled, 0)
  const totalLimit  = allTracks.reduce((s, t) => s + t.lim, 0)
  if (totalFree === 0) {
    await query(`UPDATE events SET status = 'closed' WHERE id = $1`, [eventId])
  } else if (totalFilled / totalLimit >= 0.75) {
    await query(`UPDATE events SET status = 'few_spots' WHERE id = $1`, [eventId])
  }

  res.status(201).json({ id, login, password, inviteCode: teamCode })
})

router.patch('/:id', requireAuth, async (req: Request, res: Response) => {
  const team = await queryOne<{ id: string; login: string }>(`SELECT id, login FROM teams WHERE id = $1`, [req.params.id])
  if (!team) { res.status(404).json({ error: 'Команда не найдена' }); return }

  if (req.user!.role === 'captain' && team.login !== req.user!.login) {
    res.status(403).json({ error: 'Нет доступа' }); return
  }

  const { name, captainName, email, phone, trackId } = req.body
  const fields: string[] = []
  const params: any[] = []
  let i = 1

  if (name)        { fields.push(`name = $${i++}`);         params.push(name) }
  if (captainName) { fields.push(`captain_name = $${i++}`); params.push(captainName) }
  if (email)       { fields.push(`email = $${i++}`);        params.push(email) }
  if (phone)       { fields.push(`phone = $${i++}`);        params.push(phone) }
  if (trackId)     { fields.push(`track_id = $${i++}`);     params.push(trackId) }

  if (!fields.length) { res.status(400).json({ error: 'Нет данных для обновления' }); return }

  params.push(req.params.id)
  await query(`UPDATE teams SET ${fields.join(', ')} WHERE id = $${i}`, params)
  res.json({ message: 'Команда обновлена' })
})

router.patch('/:id/status', requireAdmin, async (req: Request, res: Response) => {
  const { status } = req.body as { status?: string }
  if (!['pending', 'confirmed', 'rejected'].includes(status ?? '')) {
    res.status(400).json({ error: 'Недопустимый статус' }); return
  }
  await query(`UPDATE teams SET status = $1 WHERE id = $2`, [status, req.params.id])
  res.json({ message: 'Статус обновлён' })
})

router.delete('/:id', requireAdmin, async (req: Request, res: Response) => {
  await query(`DELETE FROM teams WHERE id = $1`, [req.params.id])
  res.json({ message: 'Команда удалена' })
})

router.get('/:id/members', requireAuth, async (req: Request, res: Response) => {
  if (req.user!.role === 'captain') {
    const team = await queryOne<{ login: string }>(`SELECT login FROM teams WHERE id = $1`, [req.params.id])
    if (!team || team.login !== req.user!.login) {
      res.status(403).json({ error: 'Нет доступа' }); return
    }
  }
  const members = await query(
    `SELECT * FROM team_members WHERE team_id = $1 ORDER BY created_at`,
    [req.params.id]
  )
  res.json(members)
})

router.post('/:id/members', requireCaptain, async (req: Request, res: Response) => {
  const team = await queryOne<{ login: string }>(`SELECT login FROM teams WHERE id = $1`, [req.params.id])
  if (!team || team.login !== req.user!.login) {
    res.status(403).json({ error: 'Нет доступа' }); return
  }

  const { fullName } = req.body as { fullName?: string }
  if (!fullName?.trim()) { res.status(400).json({ error: 'Укажите ФИО участника' }); return }

  const count = await queryOne<{ count: string }>(
    `SELECT COUNT(*) AS count FROM team_members WHERE team_id = $1`, [req.params.id]
  )
  if (parseInt(count?.count ?? '0') >= 10) {
    res.status(409).json({ error: 'Максимум 10 участников в команде' }); return
  }

  const id = generateId()
  await query(
    `INSERT INTO team_members (id, team_id, full_name) VALUES ($1, $2, $3)`,
    [id, req.params.id, fullName.trim()]
  )
  res.status(201).json({ id, team_id: req.params.id, full_name: fullName.trim(), created_at: new Date().toISOString() })
})

router.delete('/:id/members/:memberId', requireCaptain, async (req: Request, res: Response) => {
  const team = await queryOne<{ login: string }>(`SELECT login FROM teams WHERE id = $1`, [req.params.id])
  if (!team || team.login !== req.user!.login) {
    res.status(403).json({ error: 'Нет доступа' }); return
  }
  await query(
    `DELETE FROM team_members WHERE id = $1 AND team_id = $2`,
    [req.params.memberId, req.params.id]
  )
  res.json({ message: 'Участник удалён' })
})

export default router
