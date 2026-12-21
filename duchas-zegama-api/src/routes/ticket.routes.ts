import { Router } from 'express'
import { list } from '../controllers/ticket.controller.js'
import { requireAuth } from '../middleware/auth.js'

export const ticketRouter = Router()

ticketRouter.use(requireAuth)
ticketRouter.get('/', list)
