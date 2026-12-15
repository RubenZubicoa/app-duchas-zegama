import { createServer } from 'node:http'
import { config } from './config.js'
import { connectDatabase } from './db/database.js'
import { ensureIncidentIndexes } from './models/incident.model.js'
import { ensureTicketIndexes } from './models/ticket.model.js'
import { ensureUserIndexes } from './models/user.model.js'
import { createApp } from './app.js'
import { attachProcessGateway } from './process/gateway.js'

await connectDatabase()
await ensureUserIndexes()
await ensureIncidentIndexes()
await ensureTicketIndexes()

const app = createApp()
const server = createServer(app)
attachProcessGateway(server)

server.listen(config.port, () => {
  console.log(`API de duchas escuchando en http://localhost:${config.port}`)
  console.log('Conectado a MongoDB.')
})
