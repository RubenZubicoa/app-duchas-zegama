import { Router } from 'express'
import { health } from '../controllers/health.controller.js'
import { authRouter } from './auth.routes.js'
import { incidentRouter } from './incident.routes.js'
import { ticketRouter } from './ticket.routes.js'

export const apiRouter = Router()

apiRouter.get('/health', health)
apiRouter.use('/auth', authRouter)
apiRouter.use('/tickets', ticketRouter)
apiRouter.use('/incidents', incidentRouter)
