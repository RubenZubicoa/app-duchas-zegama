import type { NextFunction, Request, Response } from 'express'
import { currentUserId } from '../middleware/auth.js'
import { listTickets } from '../models/ticket.model.js'

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await listTickets(currentUserId(res)))
  } catch (error) {
    next(error)
  }
}
