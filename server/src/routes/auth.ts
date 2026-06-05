import { Router, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { query, queryOne } from '../db'
import { sendOtp } from '../mailer'
import { generateId, generateOtp } from '../utils'

const router = Router()

function signToken(payload: object): string {
  return jwt.sign(payload, process.env.JWT_SECRET ?? 'secret', {
    expiresIn: (process.env.JWT_EXPIRES_IN ?? '7d') as any,
  })
}

async function createAndSendOtp(login: string, email: string): Promise<void> {
  const otp       = generateOtp()
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000)

  await query(`DELETE FROM otp_codes WHERE login = $1`, [login])
  await query(
    `INSERT INTO otp_codes (id, login, code, expires_at) VALUES ($1, $2, $3, $4)`,
    [generateId(), login, otp, expiresAt],
  )
  await sendOtp(email, otp)
}

async function verifyOtpCode(login: string, otp: string): Promise<true | string> {
  const record = await queryOne<{ id: string; code: string; expires_at: string; used: boolean }>(
    `SELECT * FROM otp_codes WHERE login = $1 AND used = false ORDER BY expires_at DESC LIMIT 1`,
    [login],
  )
  if (!record) return 'Код не найден. Запросите новый.'
  if (new Date(record.expires_at) < new Date()) return 'Код истёк. Войдите снова.'
  if (record.code !== otp) return 'Неверный код'
  await query(`UPDATE otp_codes SET used = true WHERE id = $1`, [record.id])
  return true
}

// Вход администратора — шаг 1
router.post('/admin/login', async (req: Request, res: Response) => {
  const { login, password } = req.body as { login?: string; password?: string }

  if (!login || !password) {
    res.status(400).json({ error: 'Введите логин и пароль' }); return
  }

  // Суперадмин из переменных окружения
  if (login === (process.env.ADMIN_LOGIN ?? 'admin')) {
    if (password !== (process.env.ADMIN_PASSWORD ?? 'admin123')) {
      res.status(401).json({ error: 'Неверный логин или пароль' }); return
    }

    const adminEmail = process.env.ADMIN_EMAIL
    if (!adminEmail) {
      // dev-режим: без почты — токен сразу
      const token = signToken({ role: 'admin', login })
      res.json({ token, role: 'admin' }); return
    }

    await createAndSendOtp(login, adminEmail)
    res.json({ needsOtp: true, message: `Код отправлен на ${adminEmail}` }); return
  }

  // Администраторы из базы данных — всегда с OTP
  const admin = await queryOne<{ id: string; login: string; email: string; password_hash: string; name: string }>(
    `SELECT * FROM admins WHERE login = $1`, [login]
  )

  if (!admin) {
    res.status(401).json({ error: 'Неверный логин или пароль' }); return
  }

  const valid = await bcrypt.compare(password, admin.password_hash)
  if (!valid) {
    res.status(401).json({ error: 'Неверный логин или пароль' }); return
  }

  await createAndSendOtp(login, admin.email)
  res.json({ needsOtp: true, message: `Код отправлен на ${admin.email}` })
})

// Вход администратора — шаг 2 (OTP)
router.post('/admin/verify-otp', async (req: Request, res: Response) => {
  const { login, otp } = req.body as { login?: string; otp?: string }

  if (!login || !otp) {
    res.status(400).json({ error: 'Укажите логин и код' }); return
  }

  const result = await verifyOtpCode(login, otp)
  if (result !== true) {
    res.status(401).json({ error: result }); return
  }

  const token = signToken({ role: 'admin', login })
  res.json({ token, role: 'admin' })
})

// Вход капитана — шаг 1
router.post('/captain/login', async (req: Request, res: Response) => {
  const { login, password } = req.body as { login?: string; password?: string }

  if (!login || !password) {
    res.status(400).json({ error: 'Введите логин и пароль' }); return
  }

  const team = await queryOne<{ id: string; email: string; password_hash: string }>(
    `SELECT id, email, password_hash FROM teams WHERE login = $1`, [login],
  )

  if (!team) {
    res.status(401).json({ error: 'Неверный логин или пароль' }); return
  }

  const valid = await bcrypt.compare(password, team.password_hash)
  if (!valid) {
    res.status(401).json({ error: 'Неверный логин или пароль' }); return
  }

  await createAndSendOtp(login, team.email)
  res.json({ needsOtp: true, message: `Код отправлен на ${team.email}` })
})

// Вход капитана — шаг 2 (OTP)
router.post('/captain/verify-otp', async (req: Request, res: Response) => {
  const { login, otp } = req.body as { login?: string; otp?: string }

  if (!login || !otp) {
    res.status(400).json({ error: 'Укажите логин и код' }); return
  }

  const result = await verifyOtpCode(login, otp)
  if (result !== true) {
    res.status(401).json({ error: result }); return
  }

  const token = signToken({ role: 'captain', login })
  res.json({ token, role: 'captain', login })
})

// Восстановление пароля — шаг 1: найти по логину или email, отправить OTP
router.post('/forgot-password', async (req: Request, res: Response) => {
  const { loginOrEmail, role } = req.body as { loginOrEmail?: string; role?: string }

  if (!loginOrEmail?.trim() || !['captain', 'admin'].includes(role ?? '')) {
    res.status(400).json({ error: 'Укажите логин или email и роль' }); return
  }

  const val = loginOrEmail.trim().toLowerCase()

  if (role === 'admin') {
    // Суперадмин из env — нельзя сбросить через форму
    const superLogin = (process.env.ADMIN_LOGIN ?? 'admin').toLowerCase()
    if (val === superLogin) {
      res.status(400).json({ error: 'Пароль суперадмина задаётся в файле .env. Обратитесь к разработчику.' }); return
    }
    const admin = await queryOne<{ login: string; email: string }>(
      `SELECT login, email FROM admins WHERE login = $1 OR LOWER(email) = $1`, [val]
    )
    if (!admin) { res.status(404).json({ error: 'Администратор не найден' }); return }
    await createAndSendOtp(admin.login, admin.email)
    res.json({ login: admin.login, message: 'Код отправлен на email администратора' })
    return
  }

  // Капитан
  const team = await queryOne<{ login: string; email: string }>(
    `SELECT login, email FROM teams WHERE login = $1 OR LOWER(email) = $1 LIMIT 1`, [val]
  )
  if (!team) { res.status(404).json({ error: 'Капитан с таким логином или email не найден' }); return }
  await createAndSendOtp(team.login, team.email)
  res.json({ login: team.login, message: 'Код отправлен на ваш email' })
})

// Восстановление пароля — шаг 2: верифицировать OTP и сменить пароль
router.post('/reset-password', async (req: Request, res: Response) => {
  const { login, otp, newPassword, role } = req.body as {
    login?: string; otp?: string; newPassword?: string; role?: string
  }

  if (!login?.trim() || !otp?.trim() || !newPassword?.trim() || !['captain', 'admin'].includes(role ?? '')) {
    res.status(400).json({ error: 'Заполните все поля' }); return
  }
  if (newPassword.length < 6) {
    res.status(400).json({ error: 'Пароль должен содержать минимум 6 символов' }); return
  }

  const result = await verifyOtpCode(login, otp)
  if (result !== true) { res.status(401).json({ error: result }); return }

  const hash = await bcrypt.hash(newPassword, 10)

  if (role === 'admin') {
    await query(`UPDATE admins SET password_hash = $1 WHERE login = $2`, [hash, login])
  } else {
    // Обновляем для всех команд с этим логином (один капитан = один логин)
    await query(`UPDATE teams SET password_hash = $1 WHERE login = $2`, [hash, login])
  }

  res.json({ message: 'Пароль успешно изменён' })
})

router.get('/me', async (req: Request, res: Response) => {
  const auth = req.headers.authorization
  if (!auth?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Не авторизован' }); return
  }
  try {
    const payload = jwt.verify(auth.slice(7), process.env.JWT_SECRET ?? 'secret') as any
    res.json(payload)
  } catch {
    res.status(401).json({ error: 'Токен недействителен' })
  }
})

export default router
