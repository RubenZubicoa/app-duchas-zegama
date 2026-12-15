import { Router } from 'express'
import { list, report } from '../controllers/incident.controller.js'
import { requireAuth } from '../middleware/auth.js'

export const incidentRouter = Router()

incidentRouter.use(requireAuth)
incidentRouter.get('/', list)
incidentRouter.post('/', report)
