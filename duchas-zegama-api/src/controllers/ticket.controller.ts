import type { NextFunction, Request, Response } from 'express'
import { currentUserId } from '../middleware/auth.js'
import { CodeReadError } from '../access/codes.js'
import {
  DailyCodeLimitError,
  InvalidUseDateError,
  issueTicket,
  listTickets,
  readUseDate,
} from '../models/ticket.model.js'

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await listTickets(currentUserId(res)))
  } catch (error) {
    next(error)
  }
}

export async function buy(req: Request, res: Response, next: NextFunction) {
  try {
    const useDate = readUseDate(req.body?.useDate)
    res.status(201).json(await issueTicket(currentUserId(res), useDate))
  } catch (error) {
    if (error instanceof InvalidUseDateError) {
      res.status(400).json({ error: error.message })
      return
    }
    if (error instanceof DailyCodeLimitError) {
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
