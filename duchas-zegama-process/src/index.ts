import { config } from './config.js'
import { createApp } from './app.js'
import { startApiSocket } from './socket/client.js'

const app = createApp()

app.listen(config.port, () => {
  console.log(`Proceso del polideportivo escuchando en http://localhost:${config.port}`)
  console.log(`Leyendo códigos desde ${config.accessDbPath}`)
})

startApiSocket()
