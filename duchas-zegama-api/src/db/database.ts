import { MongoClient, ServerApiVersion, type Db } from 'mongodb'
import { config } from '../config.js'
import { errorFields, logger } from '../libs/logger.js'

let client: MongoClient | null = null

function mongoClient() {
  if (!client) {
    client = new MongoClient(config.mongoUri, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
    })
  }
  return client
}

export function getDatabase(): Db {
  return mongoClient().db(config.mongoDbName)
}

export async function connectDatabase() {
  try {
    const current = mongoClient()
    await current.connect()
    await current.db('admin').command({ ping: 1 })
    logger.info('Conectado a MongoDB', { database: config.mongoDbName })
  } catch (error) {
    logger.error('No se pudo conectar a MongoDB', errorFields(error))
    client = null
    throw new Error('No se pudo conectar a MongoDB. Revisa MONGO_URI y MONGO_DB_NAME.')
  }
}
