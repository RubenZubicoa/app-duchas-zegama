import { connectDatabase } from './db/database.js'
import { errorFields, logger } from './libs/logger.js'
import { ensureIncidentIndexes } from './models/incident.model.js'
import { ensureTicketIndexes } from './models/ticket.model.js'
import { ensureUserIndexes } from './models/user.model.js'

let pending: Promise<void> | null = null

export function ensureReady() {
  if (!pending) {
    pending = prepare().catch((error) => {
      pending = null
      throw error
    })
  }
  return pending
}

async function prepare() {
  try {
    await connectDatabase()
    await ensureUserIndexes()
    await ensureIncidentIndexes()
    await ensureTicketIndexes()
  } catch (error) {
    logger.error('La API no ha podido arrancar', errorFields(error))
    if (error instanceof Error && error.message.startsWith('No se pudo conectar a MongoDB')) {
      throw error
    }
    throw new Error('No se ha podido preparar la base de datos.')
  }
}
