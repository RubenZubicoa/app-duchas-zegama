import type { NextFunction, Request, Response } from 'express'
import { userIdFromToken } from '../utils/jwt.js'

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.header('authorization') ?? ''
  const [scheme, token] = header.split(' ')
  if (scheme !== 'Bearer' || !token) {
    res.status(401).json({ error: 'Falta el token de acceso.' })
    return
  }
  const userId = userIdFromToken(token)
  if (!userId) {
    res.status(401).json({ error: 'La sesión no es válida.' })
    return
  }
  res.locals.userId = userId
  next()
}

export function currentUserId(res: Response) {
  return res.locals.userId as string
}
