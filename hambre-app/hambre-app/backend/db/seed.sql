-- Menú inicial de HAMBRE. Ejecútalo SOLO si la tabla productos está vacía.
-- Los precios son los de tu restaurante; el jugo de naranja es un ejemplo: ajústalo desde /admin.
INSERT INTO productos (nombre, descripcion, precio, imagen, categoria) VALUES
('Desayuno continental', 'Pan, huevos, queso, jugo y café para empezar el día.', 4.00, NULL, 'Desayunos'),
('Desayuno montuvio', 'Desayuno de sabor costeño, abundante y acompañado de café.', 4.50, NULL, 'Desayunos'),
('Bolón con café', 'Bolón de verde bien dorado con una taza de café pasado.', 3.50, NULL, 'Desayunos'),
('Tigrillo', 'Verde majado con huevo revuelto y queso.', 3.50, NULL, 'Desayunos'),
('Encebollado', 'Sopa de pescado con yuca y cebolla curtida.', 3.00, NULL, 'Platos fuertes'),
('Seco de pollo', 'Pollo guisado con arroz y maduro, como en casa.', 3.00, '/img/seco-de-pollo.jpg', 'Platos fuertes'),
('Guatita', 'Guiso de mondongo con salsa de maní, papa y arroz.', 3.00, NULL, 'Platos fuertes'),
('Almuerzo del día', 'Sopa, plato fuerte y jugo. El menú cambia cada día.', 3.00, NULL, 'Almuerzos'),
('Empanada de verde', 'Empanada de verde rellena de queso. Precio por unidad.', 1.00, NULL, 'Snacks'),
('Jugo de naranja', 'Jugo natural recién exprimido.', 1.00, '/img/jugo-naranja.webp', 'Bebidas');
