import type { Request, Response } from 'express'
import { isApiConnected } from '../socket/client.js'

export function health(_req: Request, res: Response) {
  res.json({ ok: true, apiConnected: isApiConnected() })
}
