import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

import authRoutes   from './routes/auth'
import eventRoutes  from './routes/events'
import teamRoutes   from './routes/teams'
import codeRoutes   from './routes/codes'
import adminRoutes  from './routes/admins'

dotenv.config()

const app  = express()
const PORT = Number(process.env.PORT ?? 3000)

app.use(cors({
  origin: process.env.CLIENT_URL ?? 'http://localhost:5173',
  credentials: true,
}))
app.use(express.json())

// Логируем запросы в dev-режиме
app.use((req, _res, next) => {
  console.log(`${req.method} ${req.path}`)
  next()
})

app.use('/api/auth',   authRoutes)
app.use('/api/events', eventRoutes)
app.use('/api/teams',  teamRoutes)
app.use('/api/codes',  codeRoutes)
app.use('/api/admins', adminRoutes)

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() })
})

app.use((_req, res) => {
  res.status(404).json({ error: 'Маршрут не найден' })
})

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Ошибка сервера:', err)
  res.status(500).json({ error: 'Внутренняя ошибка сервера' })
})

app.listen(PORT, () => {
  console.log(`\n🚀 IT-Куб API запущен: http://localhost:${PORT}/api`)
  console.log(`   Health check: http://localhost:${PORT}/api/health\n`)
})
