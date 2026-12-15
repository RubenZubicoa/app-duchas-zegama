import type { NextFunction, Request, Response } from 'express'
import { AccessReadError, listCodes } from '../access/codes.js'

export async function list(_req: Request, res: Response, next: NextFunction) {
  try {
    res.json({ codes: await listCodes() })
  } catch (error) {
    if (error instanceof AccessReadError) {
      res.status(500).json({ error: error.message })
      return
    }
    next(error)
  }
}
