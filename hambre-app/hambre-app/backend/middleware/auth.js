const jwt = require('jsonwebtoken')

// Protege las rutas del personal (cocina y administración)
module.exports = function requiereAuth(req, res, next) {
  const cabecera = req.headers.authorization || ''
  const token = cabecera.startsWith('Bearer ') ? cabecera.slice(7) : null
  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ mensaje: 'Sesión no válida o vencida' })
  }
}
