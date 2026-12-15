import express from 'express'
import { sendError } from './middleware/error.js'
import { apiRouter } from './routes/index.js'

export function createApp() {
  const app = express()

  app.use(express.json({ limit: '32kb' }))
  app.use('/api', apiRouter)
  app.use(sendError)

  return app
}
