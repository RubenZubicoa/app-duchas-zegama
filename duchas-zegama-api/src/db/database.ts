import { MongoClient, ServerApiVersion } from 'mongodb'
import { config } from '../config.js'
import { errorFields, logger } from '../libs/logger.js'

const client = new MongoClient(config.mongoUri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
})

export const database = client.db(config.mongoDbName)

export async function connectDatabase() {
  try {
    await client.connect()
    await client.db('admin').command({ ping: 1 })
    logger.info('Conectado a MongoDB', { database: config.mongoDbName })
  } catch (error) {
    logger.error('No se pudo conectar a MongoDB', errorFields(error))
    throw new Error('No se pudo conectar a MongoDB. Revisa MONGO_URI y MONGO_DB_NAME.')
  }
}
