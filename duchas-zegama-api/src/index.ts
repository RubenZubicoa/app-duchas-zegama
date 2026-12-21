import { createServer } from 'node:http'
import { config } from './config.js'
import { connectDatabase } from './db/database.js'
import { errorFields, logger } from './libs/logger.js'
import { ensureIncidentIndexes } from './models/incident.model.js'
import { ensureTicketIndexes } from './models/ticket.model.js'
import { ensureUserIndexes } from './models/user.model.js'
import { createApp } from './app.js'
import { attachProcessGateway } from './process/gateway.js'

try {
  await connectDatabase()
  await ensureUserIndexes()
  await ensureIncidentIndexes()
  await ensureTicketIndexes()
} catch (error) {
  logger.error('La API no ha podido arrancar', errorFields(error))
  process.exit(1)
}

if (!config.stripeWebhookSecret) {
  logger.warn(
    'Falta STRIPE_WEBHOOK_SECRET. El ticket se entrega al volver de la pasarela, pero el webhook es necesario antes de usarlo en producción.',
  )
}

const app = createApp()
const server = createServer(app)
attachProcessGateway(server)

server.listen(config.port, () => {
  logger.info('API de duchas escuchando', { url: `http://localhost:${config.port}` })
})
