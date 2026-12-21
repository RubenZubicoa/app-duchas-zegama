import type { NextFunction, Request, Response } from 'express'
import { currentUserId } from '../middleware/auth.js'
import { CodeReadError, NoEntryCodeError, takeNextCode } from '../access/codes.js'
import { buyTicket, listTickets } from '../models/ticket.model.js'

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await listTickets(currentUserId(res)))
  } catch (error) {
    next(error)
  }
}

export async function buy(_req: Request, res: Response, next: NextFunction) {
  try {
    const code = await takeNextCode()
    res.status(201).json(await buyTicket(currentUserId(res), code))
  } catch (error) {
    if (error instanceof NoEntryCodeError) {
      res.status(409).json({ error: error.message })
      return
    }
    if (error instanceof CodeReadError) {
      res.status(502).json({ error: error.message })
      return
    }
    next(error)
  }
}
