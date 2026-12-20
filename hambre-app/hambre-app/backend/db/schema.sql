-- Ejecuta este script dentro de TU base de datos (la misma que pones en DB_NAME).
-- Es seguro: solo crea las tablas si todavía no existen.

CREATE TABLE IF NOT EXISTS productos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  descripcion TEXT NULL,
  precio DECIMAL(8,2) NOT NULL,
  imagen VARCHAR(255) NULL,
  categoria VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS pedidos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  mesa INT NOT NULL,
  total DECIMAL(8,2) NOT NULL,
  estado VARCHAR(20) NOT NULL DEFAULT 'Pendiente',
  fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_estado_fecha (estado, fecha)
);

CREATE TABLE IF NOT EXISTS detalle_pedido (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pedido_id INT NOT NULL,
  producto_id INT NOT NULL,
  cantidad INT NOT NULL,
  subtotal DECIMAL(8,2) NOT NULL,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
  FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- Si tus tablas YA existían de la versión anterior, ejecuta además esta línea
-- para permitir los nuevos estados (Preparando, Cancelado):
-- ALTER TABLE pedidos MODIFY estado VARCHAR(20) NOT NULL DEFAULT 'Pendiente';
