import type { NextFunction, Request, Response } from 'express'
import { currentUserId } from '../middleware/auth.js'
import { buyTicket, listTickets } from '../models/ticket.model.js'
import {
  CodeReadError,
  NoEntryCodeError,
  ProcessUnavailableError,
  requestEntryCode,
} from '../process/gateway.js'

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await listTickets(currentUserId(res)))
  } catch (error) {
    next(error)
  }
}

export async function buy(_req: Request, res: Response, next: NextFunction) {
  try {
    const code = await requestEntryCode()
    res.status(201).json(await buyTicket(currentUserId(res), code))
  } catch (error) {
    if (error instanceof NoEntryCodeError) {
      res.status(409).json({ error: error.message })
      return
    }
    if (error instanceof ProcessUnavailableError) {
      res.status(503).json({ error: error.message })
      return
    }
    if (error instanceof CodeReadError) {
      res.status(502).json({ error: error.message })
      return
    }
    next(error)
  }
}
