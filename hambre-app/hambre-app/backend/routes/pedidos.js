const router = require('express').Router()
const db = require('../config/db')
const requiereAuth = require('../middleware/auth')

const ESTADOS = ['Pendiente', 'Preparando', 'Entregado', 'Cancelado']
const MAX_MESAS = Number(process.env.MAX_MESAS) || 20

// Límite simple de pedidos por IP (evita que alguien llene la cocina de pedidos falsos)
const envios = new Map()
function limitePedidos(req, res, next) {
  const ahora = Date.now()
  const recientes = (envios.get(req.ip) || []).filter((t) => ahora - t < 10 * 60 * 1000)
  if (recientes.length >= 30) {
    return res.status(429).json({ mensaje: 'Demasiados pedidos seguidos. Llama al mesero.' })
  }
  recientes.push(ahora)
  envios.set(req.ip, recientes)
  next()
}

// Une cada pedido con sus platos (corrige que la cocina perdía el detalle al recargar)
async function conItems(pedidos) {
  if (!pedidos.length) return []
  const [detalle] = await db.query(
    `SELECT d.pedido_id, d.cantidad, d.subtotal, pr.nombre
       FROM detalle_pedido d
       LEFT JOIN productos pr ON pr.id = d.producto_id
      WHERE d.pedido_id IN (?)`,
    [pedidos.map((p) => p.id)]
  )
  const porPedido = new Map()
  for (const d of detalle) {
    const lista = porPedido.get(d.pedido_id) || []
    lista.push({ nombre: d.nombre ?? 'Producto eliminado', cantidad: d.cantidad, subtotal: Number(d.subtotal) })
    porPedido.set(d.pedido_id, lista)
  }
  return pedidos.map((p) => ({
    id: p.id,
    mesa: p.mesa,
    total: Number(p.total),
    estado: p.estado,
    fecha: p.fecha,
    items: porPedido.get(p.id) || []
  }))
}

// Cliente: crear pedido. El precio SIEMPRE se lee de la base de datos, no del navegador.
router.post('/pedidos', limitePedidos, async (req, res) => {
  const mesa = Number(req.body?.mesa)
  const items = req.body?.items
  if (!Number.isInteger(mesa) || mesa < 1 || mesa > MAX_MESAS) {
    return res.status(400).json({ mensaje: `La mesa debe estar entre 1 y ${MAX_MESAS}` })
  }
  if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
    return res.status(400).json({ mensaje: 'El pedido está vacío' })
  }

  const cantidades = new Map()
  for (const it of items) {
    const id = Number(it?.id)
    const cantidad = Number(it?.cantidad)
    if (!Number.isInteger(id) || !Number.isInteger(cantidad) || cantidad < 1 || cantidad > 20) {
      return res.status(400).json({ mensaje: 'Pedido inválido' })
    }
    cantidades.set(id, (cantidades.get(id) || 0) + cantidad)
  }

  const ids = [...cantidades.keys()]
  const [productos] = await db.query('SELECT id, nombre, precio FROM productos WHERE id IN (?)', [ids])
  if (productos.length !== ids.length) {
    return res.status(400).json({ mensaje: 'Algún plato ya no está disponible. Actualiza el menú.' })
  }

  let total = 0
  const detalle = productos.map((p) => {
    const cantidad = cantidades.get(p.id)
    const subtotal = Math.round(Number(p.precio) * cantidad * 100) / 100
    total += subtotal
    return { productoId: p.id, nombre: p.nombre, cantidad, subtotal }
  })
  total = Math.round(total * 100) / 100

  const conexion = await db.getConnection()
  let pedidoId
  try {
    await conexion.beginTransaction()
    const [r] = await conexion.query('INSERT INTO pedidos (mesa, total, estado) VALUES (?, ?, ?)', [mesa, total, 'Pendiente'])
    pedidoId = r.insertId
    await conexion.query(
      'INSERT INTO detalle_pedido (pedido_id, producto_id, cantidad, subtotal) VALUES ?',
      [detalle.map((d) => [pedidoId, d.productoId, d.cantidad, d.subtotal])]
    )
    await conexion.commit()
  } catch (e) {
    await conexion.rollback()
    throw e
  } finally {
    conexion.release()
  }

  const pedido = {
    id: pedidoId,
    mesa,
    total,
    estado: 'Pendiente',
    fecha: new Date().toISOString(),
    items: detalle.map(({ nombre, cantidad, subtotal }) => ({ nombre, cantidad, subtotal }))
  }
  req.app.get('io').to('personal').emit('nuevoPedido', pedido)
  res.status(201).json({ id: pedidoId, mesa, total })
})

// Personal: listar pedidos (activos = solo Pendiente y Preparando)
router.get('/pedidos', requiereAuth, async (req, res) => {
  const limite = Math.min(Number(req.query.limite) || 50, 200)
  const [filas] =
    req.query.activos === '1'
      ? await db.query(
          "SELECT id, mesa, total, estado, fecha FROM pedidos WHERE estado IN ('Pendiente', 'Preparando') ORDER BY fecha ASC LIMIT ?",
          [limite]
        )
      : await db.query('SELECT id, mesa, total, estado, fecha FROM pedidos ORDER BY fecha DESC, id DESC LIMIT ?', [limite])
  res.json(await conItems(filas))
})

// Personal: cambiar estado y avisar a las demás pantallas
router.put('/pedidos/:id/estado', requiereAuth, async (req, res) => {
  const id = Number(req.params.id)
  const { estado } = req.body || {}
  if (!ESTADOS.includes(estado)) return res.status(400).json({ mensaje: 'Estado no válido' })
  const [r] = await db.query('UPDATE pedidos SET estado = ? WHERE id = ?', [estado, id])
  if (!r.affectedRows) return res.status(404).json({ mensaje: 'Pedido no encontrado' })
  req.app.get('io').to('personal').emit('pedidoActualizado', { id, estado })
  res.json({ id, estado })
})

// Personal: números del día para el panel de administración
router.get('/resumen', requiereAuth, async (_req, res) => {
  const [[hoy]] = await db.query(
    "SELECT COUNT(*) AS pedidosHoy, COALESCE(SUM(CASE WHEN estado <> 'Cancelado' THEN total END), 0) AS ventasHoy FROM pedidos WHERE DATE(fecha) = CURDATE()"
  )
  const [[activos]] = await db.query("SELECT COUNT(*) AS pendientes FROM pedidos WHERE estado IN ('Pendiente', 'Preparando')")
  const [[prod]] = await db.query('SELECT COUNT(*) AS productos FROM productos')
  res.json({
    pedidosHoy: hoy.pedidosHoy,
    ventasHoy: Number(hoy.ventasHoy),
    pendientes: activos.pendientes,
    productos: prod.productos
  })
})

module.exports = router
