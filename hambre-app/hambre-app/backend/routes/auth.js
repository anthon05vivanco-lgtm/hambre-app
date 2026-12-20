const router = require('express').Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

// Límite simple de intentos por IP para frenar adivinadores de claves
const intentos = new Map()
const VENTANA_MS = 15 * 60 * 1000
const MAX_INTENTOS = 8

router.post('/login', async (req, res) => {
  const ip = req.ip
  const ahora = Date.now()
  const recientes = (intentos.get(ip) || []).filter((t) => ahora - t < VENTANA_MS)
  if (recientes.length >= MAX_INTENTOS) {
    return res.status(429).json({ mensaje: 'Demasiados intentos. Prueba de nuevo en unos minutos.' })
  }

  const { usuario, clave } = req.body || {}
  const valido =
    typeof usuario === 'string' &&
    typeof clave === 'string' &&
    usuario === process.env.ADMIN_USER &&
    (await bcrypt.compare(clave, process.env.ADMIN_PASSWORD_HASH))

  if (!valido) {
    recientes.push(ahora)
    intentos.set(ip, recientes)
    return res.status(401).json({ mensaje: 'Usuario o clave incorrectos' })
  }

  intentos.delete(ip)
  const token = jwt.sign({ rol: 'personal', usuario }, process.env.JWT_SECRET, { expiresIn: '12h' })
  res.json({ token })
})

module.exports = router
