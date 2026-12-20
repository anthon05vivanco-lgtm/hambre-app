const router = require('express').Router()
const db = require('../config/db')
const requiereAuth = require('../middleware/auth')

const COLUMNAS = 'id, nombre, descripcion, precio, imagen, categoria'
const formato = (p) => ({ ...p, precio: Number(p.precio) })

function validar(body = {}) {
  const nombre = String(body.nombre ?? '').trim()
  const categoria = String(body.categoria ?? '').trim()
  const precio = Number(body.precio)
  if (!nombre || nombre.length > 100) return { error: 'El nombre es obligatorio (máximo 100 caracteres)' }
  if (!categoria || categoria.length > 50) return { error: 'La categoría es obligatoria' }
  if (!Number.isFinite(precio) || precio < 0 || precio > 999) return { error: 'El precio no es válido' }
  return {
    datos: [
      nombre,
      String(body.descripcion ?? '').trim() || null,
      Math.round(precio * 100) / 100,
      String(body.imagen ?? '').trim() || null,
      categoria
    ]
  }
}

// Público: el menú lo ve cualquier cliente
router.get('/', async (_req, res) => {
  const [filas] = await db.query(`SELECT ${COLUMNAS} FROM productos ORDER BY categoria, nombre`)
  res.json(filas.map(formato))
})

router.post('/', requiereAuth, async (req, res) => {
  const { error, datos } = validar(req.body)
  if (error) return res.status(400).json({ mensaje: error })
  const [r] = await db.query(
    'INSERT INTO productos (nombre, descripcion, precio, imagen, categoria) VALUES (?, ?, ?, ?, ?)',
    datos
  )
  res.status(201).json({ id: r.insertId })
})

router.put('/:id', requiereAuth, async (req, res) => {
  const { error, datos } = validar(req.body)
  if (error) return res.status(400).json({ mensaje: error })
  const [r] = await db.query(
    'UPDATE productos SET nombre = ?, descripcion = ?, precio = ?, imagen = ?, categoria = ? WHERE id = ?',
    [...datos, Number(req.params.id)]
  )
  if (!r.affectedRows) return res.status(404).json({ mensaje: 'Producto no encontrado' })
  res.json({ mensaje: 'Producto actualizado' })
})

router.delete('/:id', requiereAuth, async (req, res) => {
  try {
    const [r] = await db.query('DELETE FROM productos WHERE id = ?', [Number(req.params.id)])
    if (!r.affectedRows) return res.status(404).json({ mensaje: 'Producto no encontrado' })
    res.json({ mensaje: 'Producto eliminado' })
  } catch (e) {
    if (e.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ mensaje: 'Este producto tiene pedidos asociados y no se puede eliminar' })
    }
    throw e
  }
})

module.exports = router
