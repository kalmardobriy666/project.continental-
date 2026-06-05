import { Router, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { query, queryOne } from '../db'
import { requireAdmin } from '../middleware/auth'
import { generateId, generateCode } from '../utils'

const router = Router()

router.get('/', requireAdmin, async (_req: Request, res: Response) => {
  const admins = await query(
    `SELECT id, login, name, email, created_at FROM admins ORDER BY created_at DESC`
  )
  res.json(admins)
})

router.post('/', requireAdmin, async (req: Request, res: Response) => {
  const { name, login, email } = req.body as { name?: string; login?: string; email?: string }

  if (!name?.trim() || !login?.trim() || !email?.trim()) {
    res.status(400).json({ error: 'Укажите имя, логин и email' }); return
  }

  const existing = await queryOne(
    `SELECT id FROM admins WHERE login = $1`, [login.trim()]
  )
  if (existing) {
    res.status(409).json({ error: 'Логин уже занят' }); return
  }

  const password = generateCode(10)
  const hash     = await bcrypt.hash(password, 10)
  const id       = generateId()

  await query(
    `INSERT INTO admins (id, login, name, email, password_hash) VALUES ($1, $2, $3, $4, $5)`,
    [id, login.trim(), name.trim(), email.trim(), hash]
  )

  res.status(201).json({ id, login: login.trim(), name: name.trim(), email: email.trim(), password, created_at: new Date().toISOString() })
})

// Сменить пароль администратора (старый + новый)
router.post('/me/change-password', requireAdmin, async (req: Request, res: Response) => {
  const { oldPassword, newPassword } = req.body as { oldPassword?: string; newPassword?: string }

  if (!oldPassword?.trim() || !newPassword?.trim()) {
    res.status(400).json({ error: 'Укажите старый и новый пароль' }); return
  }
  if (newPassword.length < 6) {
    res.status(400).json({ error: 'Новый пароль должен содержать минимум 6 символов' }); return
  }

  // Суперадмин из .env — пароль задаётся только там
  if (req.user!.login === (process.env.ADMIN_LOGIN ?? 'admin')) {
    res.status(400).json({ error: 'Пароль суперадмина задаётся в файле .env сервера' }); return
  }

  const admin = await queryOne<{ password_hash: string }>(
    `SELECT password_hash FROM admins WHERE login = $1`, [req.user!.login]
  )
  if (!admin) { res.status(404).json({ error: 'Администратор не найден' }); return }

  const valid = await bcrypt.compare(oldPassword, admin.password_hash)
  if (!valid) { res.status(401).json({ error: 'Неверный старый пароль' }); return }

  const hash = await bcrypt.hash(newPassword, 10)
  await query(`UPDATE admins SET password_hash = $1 WHERE login = $2`, [hash, req.user!.login])
  res.json({ message: 'Пароль изменён' })
})

router.delete('/:id', requireAdmin, async (req: Request, res: Response) => {
  await query(`DELETE FROM admins WHERE id = $1`, [req.params.id])
  res.json({ message: 'Администратор удалён' })
})

export default router
