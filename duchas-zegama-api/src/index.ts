import { config } from './config.js'
import { connectDatabase } from './db/database.js'
import { ensureIncidentIndexes } from './models/incident.model.js'
import { ensureUserIndexes } from './models/user.model.js'
import { createApp } from './app.js'

await connectDatabase()
await ensureUserIndexes()
await ensureIncidentIndexes()

const app = createApp()

app.listen(config.port, () => {
  console.log(`API de duchas escuchando en http://localhost:${config.port}`)
  console.log('Conectado a MongoDB.')
})
