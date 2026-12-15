import type { NextFunction, Request, Response } from 'express'
import { config } from '../config.js'
import { incidentEmailHtml } from '../libs/incident-email.js'
import { sendEmail } from '../libs/nodemailer.js'
import { currentUserId } from '../middleware/auth.js'
import { DailyIncidentLimitError, listIncidents, reportIncident } from '../models/incident.model.js'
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
    const incident = await reportIncident(currentUserId(res), text)
    await sendEmail(
      config.incidentNotifyEmail,
      'Nueva incidencia en Duchas Zegama',
      incidentEmailHtml(incident.text, incident.reportedAt),
    )
    res.status(201).json(incident)
  } catch (error) {
    if (error instanceof DailyIncidentLimitError) {
      res.status(429).json({ error: error.message })
      return
    }
    next(error)
  }
}
