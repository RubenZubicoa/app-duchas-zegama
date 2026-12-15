import type { Request, Response } from 'express'
import { currentUserId } from '../middleware/auth.js'
import { buyTicket, listTickets } from '../models/ticket.model.js'

export function list(_req: Request, res: Response) {
  res.json(listTickets(currentUserId(res)))
}

export function buy(_req: Request, res: Response) {
  res.status(201).json(buyTicket(currentUserId(res)))
}
