import { Router } from 'express'
import { list } from '../controllers/code.controller.js'
import { health } from '../controllers/health.controller.js'

export const apiRouter = Router()

apiRouter.get('/health', health)
apiRouter.get('/codes', list)
