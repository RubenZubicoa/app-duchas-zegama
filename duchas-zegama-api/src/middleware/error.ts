import type { NextFunction, Request, Response } from 'express'

export function sendError(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  console.error(error)
  if (res.headersSent) return
  res.status(500).json({ error: 'Error interno del servidor.' })
}
