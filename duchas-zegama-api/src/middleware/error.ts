import type { NextFunction, Request, Response } from 'express'
import { errorFields, logger } from '../libs/logger.js'

export function sendError(error: unknown, req: Request, res: Response, _next: NextFunction) {
  logger.error('Error interno', { method: req.method, path: req.originalUrl, ...errorFields(error) })
  if (res.headersSent) return
  res.status(500).json({ error: 'Error interno del servidor.' })
}
