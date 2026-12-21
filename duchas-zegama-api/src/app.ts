import cors from 'cors'
import express from 'express'
import { config, configError, isAllowedOrigin } from './config.js'
import { webhook } from './controllers/payment.controller.js'
import { logger } from './libs/logger.js'
import { sendError } from './middleware/error.js'
import { requestLog } from './middleware/request-log.js'
import { ensureReady } from './ready.js'
import { apiRouter } from './routes/index.js'

let warnedWebhook = false

export function createApp() {
  const app = express()

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || isAllowedOrigin(origin)) {
          callback(null, true)
          return
        }
        callback(null, false)
      },
    }),
  )

  app.use(async (_req, res, next) => {
    const problem = configError()
    if (problem) {
      res.status(500).json({ error: problem })
      return
    }
    if (!warnedWebhook && !config.stripeWebhookSecret) {
      warnedWebhook = true
      logger.warn(
        'Falta STRIPE_WEBHOOK_SECRET. El ticket se entrega al volver de la pasarela, pero el webhook es necesario antes de usarlo en producción.',
      )
    }
    try {
      await ensureReady()
      next()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se ha podido preparar la API.'
      res.status(503).json({ error: message })
    }
  })

  app.get('/', (_req, res) => {
    res.json({ ok: true })
  })

  app.use(requestLog)
  app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), webhook)
  app.use(express.json({ limit: '32kb' }))
  app.use('/api', apiRouter)
  app.use(sendError)

  return app
}

const app = createApp()

export default app
