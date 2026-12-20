require('dotenv').config()
const express = require('express')
const cors = require('cors')
const http = require('http')
const jwt = require('jsonwebtoken')
const { Server } = require('socket.io')

const faltantes = ['DB_HOST', 'DB_USER', 'DB_NAME', 'JWT_SECRET', 'ADMIN_USER', 'ADMIN_PASSWORD_HASH'].filter(
  (k) => !process.env[k]
)
if (faltantes.length) {
  console.error('Faltan variables en el archivo .env:', faltantes.join(', '))
  process.exit(1)
}

const origenes = (process.env.CORS_ORIGIN || 'http://localhost:4200').split(',').map((s) => s.trim())

const app = express()
const server = http.createServer(app)
const io = new Server(server, { cors: { origin: origenes } })
app.set('io', io)
app.set('trust proxy', 1)

app.use(cors({ origin: origenes }))
app.use(express.json({ limit: '100kb' }))

// Solo el personal con sesión válida entra a la sala que recibe los pedidos
io.use((socket, next) => {
  try {
    jwt.verify(socket.handshake.auth?.token, process.env.JWT_SECRET)
    socket.join('personal')
  } catch {
    /* conexión sin permisos: no recibe pedidos */
  }
  next()
})

app.get('/', (_req, res) => res.json({ servicio: 'HAMBRE API', estado: 'ok' }))
app.use('/api/auth', require('./routes/auth'))
app.use('/api/productos', require('./routes/productos'))
app.use('/api', require('./routes/pedidos'))

app.use((_req, res) => res.status(404).json({ mensaje: 'Ruta no encontrada' }))
app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ mensaje: 'Error interno del servidor' })
})

const PORT = process.env.PORT || 3000
server.listen(PORT, () => console.log(`HAMBRE API escuchando en el puerto ${PORT}`))
