import type { NextFunction, Request, Response } from 'express'
import { currentUserId } from '../middleware/auth.js'
import { listIncidents, reportIncident } from '../models/incident.model.js'
import { readString } from '../utils/parse.js'

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await listIncidents(currentUserId(res)))
  } catch (error) {
    next(error)
  }
}

export async function report(req: Request, res: Response, next: NextFunction) {
  const text = readString(req.body?.text)
  if (!text) {
    res.status(400).json({ error: 'Describe la incidencia.' })
    return
  }
  if (text.length > 500) {
    res.status(400).json({ error: 'La incidencia no puede superar los 500 caracteres.' })
    return
  }

  try {
    res.status(201).json(await reportIncident(currentUserId(res), text))
  } catch (error) {
    next(error)
  }
}
