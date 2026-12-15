import type { NextFunction, Request, Response } from 'express'
import { logger } from '../libs/logger.js'

export function requestLog(req: Request, res: Response, next: NextFunction) {
  const started = Date.now()
  const sendJson = res.json.bind(res)

  res.json = (body) => {
    if (
      res.statusCode >= 400 &&
      body &&
      typeof body === 'object' &&
      'error' in body &&
      typeof body.error === 'string'
    ) {
      res.locals.errorMessage = body.error
    }
    return sendJson(body)
  }

  res.on('finish', () => {
    const fields = {
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs: Date.now() - started,
      error: typeof res.locals.errorMessage === 'string' ? res.locals.errorMessage : undefined,
    }
    if (res.statusCode >= 500) logger.error('Petición fallida', fields)
    else if (res.statusCode >= 400) logger.warn('Petición rechazada', fields)
    else logger.info('Petición completada', fields)
  })

  next()
}
