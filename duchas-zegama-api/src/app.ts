import cors from 'cors'
import express from 'express'
import { config } from './config.js'
import { sendError } from './middleware/error.js'
import { requestLog } from './middleware/request-log.js'
import { apiRouter } from './routes/index.js'

export function createApp() {
  const app = express()

  app.use(requestLog)
  app.use(cors({ origin: config.corsOrigin }))
  app.use(express.json({ limit: '32kb' }))
  app.use('/api', apiRouter)
  app.use(sendError)

  return app
}
