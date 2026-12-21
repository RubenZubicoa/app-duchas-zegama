import app from './app.js'
import { config, configError } from './config.js'
import { errorFields, logger } from './libs/logger.js'
import { ensureReady } from './ready.js'

if (!process.env.VERCEL) {
  const problem = configError()
  if (problem) {
    logger.error(problem)
    process.exit(1)
  }

  try {
    await ensureReady()
  } catch (error) {
    logger.error('La API no ha podido arrancar', errorFields(error))
    process.exit(1)
  }

  app.listen(config.port, () => {
    logger.info('API de duchas escuchando', { url: `http://localhost:${config.port}` })
  })
}
