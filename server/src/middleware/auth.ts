import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

export interface JwtPayload {
  role: 'admin' | 'captain'
  teamId?: string
  login?: string
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload
    }
  }
}

/**
 * Проверяет JWT из заголовка Authorization: Bearer <token>
 * или из query-параметра _token (используется при скачивании файлов).
 */
function verifyToken(req: Request): JwtPayload | null {
  const secret = process.env.JWT_SECRET ?? 'secret'

  // 1. Authorization header
  const authHeader = req.headers.authorization
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7)
    try {
      return jwt.verify(token, secret) as JwtPayload
    } catch {
      return null
    }
  }

  // 2. _token query param (для скачивания CSV через <a href>)
  const queryToken = req.query._token as string | undefined
  if (queryToken) {
    try {
      return jwt.verify(queryToken, secret) as JwtPayload
    } catch {
      return null
    }
  }

  return null
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const payload = verifyToken(req)
  if (!payload) {
    res.status(401).json({ error: 'Требуется авторизация' })
    return
  }
  req.user = payload
  next()
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const payload = verifyToken(req)
  if (!payload) {
    res.status(401).json({ error: 'Требуется авторизация' })
    return
  }
  if (payload.role !== 'admin') {
    res.status(403).json({ error: 'Доступ запрещён. Требуются права администратора.' })
    return
  }
  req.user = payload
  next()
}

export function requireCaptain(req: Request, res: Response, next: NextFunction): void {
  const payload = verifyToken(req)
  if (!payload) {
    res.status(401).json({ error: 'Требуется авторизация' })
    return
  }
  if (payload.role !== 'captain') {
    res.status(403).json({ error: 'Доступ запрещён.' })
    return
  }
  req.user = payload
  next()
}
