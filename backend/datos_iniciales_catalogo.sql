-- IMPORTANTE !!!!!!!!!! NO BORRAR ESTE ARCHIVO. GRACIAS :) 

-- Administrador por defecto para flujo de caja automático
INSERT INTO persona (email, nombre_usuario, tipo_persona, tipo_autenticacion, fecha_creacion, fecha_actualizacion) VALUES
('admin@artesano.com', 'admin34322', 'ADMINISTRADOR', 'LOCAL', NOW(), NOW());
INSERT INTO administrador (id, password_hash, nombre, apellido, dni, telefono, fecha_contratacion, nivel_acceso, cargo) VALUES
(1, '$2a$10$N9qo8uLOickgx2ZMRZoMy.bIZjEWjN8lU6UjPPrNfJZ7IEQKNxfCe', 'Sistema', 'Administrador', '00000000', '970790102', CURDATE(), 1, 'Administrador del Sistema');

-- 1. CATEGORÍAS PADRE (nivel 1)

INSERT INTO categoria (nombre, slug, descripcion, imagen_url, activo, categoria_padre_id) VALUES
('Pies y Tartas', 'pies-y-tartas', 'Deliciosas tartas y pies para compartir en familia', '/categorias/pies-tartas-carrusel.png', TRUE, NULL),
('Tortas y Postres', 'tortas-y-postres', 'Tortas artesanales y postres especiales para toda ocasión', '/categorias/pastel-postres-carrusel.png', TRUE, NULL),
('Cupcakes y Muffins', 'cupcakes-y-muffins', 'Cupcakes decorados y muffins caseros', '/categorias/cupcake-muffin-carrusel.png', TRUE, NULL),
('Tortas de Chocolate', 'tortas-de-chocolate', 'Tortas de chocolate para los amantes del cacao', '/categorias/torta-chocolate-carrusel.png', TRUE, NULL),
('Bocaditos y Dulces Peruanos', 'bocaditos-y-dulces-peruanos', 'Bocaditos y dulces tradicionales peruanos perfectos para eventos', '/categorias/bocaditos-dulces-carrusel.png', TRUE, NULL);

-- 2. SUBCATEGORÍAS (nivel 2) 
-- Ojo, algunas categorias tienen subcategorías y otras no.

-- Subcategorías de "Tortas y Postres"
INSERT INTO categoria (nombre, slug, descripcion, imagen_url, activo, categoria_padre_id) VALUES
('Tortas Clásicas', 'tortas-clasicas', 'Las tortas tradicionales de siempre', '/subcategorias/tortas-clasicas.png', TRUE, 2),
('Postres Fríos', 'postres-frios', 'Tiramisú, cheesecake y más', '/subcategorias/postres-frios.png', TRUE, 2);

-- Subcategorías de "Cupcakes y Muffins"
INSERT INTO categoria (nombre, slug, descripcion, imagen_url, activo, categoria_padre_id) VALUES
('Cupcakes Decorados', 'cupcakes-decorados', 'Cupcakes con decoraciones personalizadas', '/subcategorias/cupcakes-decorados.png', TRUE, 3),
('Muffins Caseros', 'muffins-caseros', 'Muffins artesanales recién horneados', '/subcategorias/muffins-caseros.png', TRUE, 3);


-- 3. PRODUCTOS

-- PRODUCTOS DE "Pies y Tartas" (categoría_id = 1)
INSERT INTO producto (nombre, slug, descripcion, alergenos, precio_base, tiempo_preparacion_horas, disponible, destacado, es_de_temporada, categoria_id) VALUES
('Torta de zanahoria', 'torta-zanahoria', 'Torta de zanahoria con glaseado', 'Gluten, Lácteos, Huevos', 68.00, 24, TRUE, TRUE, FALSE, 1),
('Torta de pecanas', 'torta-pecanas', 'Torta con pecanas crujientes y caramelo', 'Gluten, Frutos secos, Lácteos, Huevos', 68.00, 24, TRUE, TRUE, FALSE, 1),
('Pie de manzana', 'pie-manzana', 'Clásico pie de manzana con canela', 'Gluten, Lácteos', 55.00, 24, TRUE, FALSE, FALSE, 1);

-- PRODUCTOS DE "Tortas Clásicas" (subcategoría, id = 6)
INSERT INTO producto (nombre, slug, descripcion, alergenos, precio_base, tiempo_preparacion_horas, disponible, destacado, es_de_temporada, categoria_id) VALUES
('Torta de fresa', 'torta-fresa', 'Torta con fresas frescas y crema', 'Gluten, Lácteos, Huevos', 75.00, 24, TRUE, TRUE, TRUE, 6),
('Torta de vainilla clásica', 'torta-vainilla-clasica', 'Torta de vainilla con buttercream', 'Gluten, Lácteos, Huevos', 65.00, 24, TRUE, FALSE, FALSE, 6);

-- PRODUCTOS DE "Postres Fríos" (subcategoría, id = 7)
INSERT INTO producto (nombre, slug, descripcion, alergenos, precio_base, tiempo_preparacion_horas, disponible, destacado, es_de_temporada, categoria_id) VALUES
('Tiramisú', 'tiramisu', 'Tiramisú italiano con café y mascarpone', 'Gluten, Lácteos, Huevos, Cafeína', 70.00, 12, TRUE, TRUE, FALSE, 7),
('Tres leches', 'tres-leches', 'Postre tres leches con merengue', 'Gluten, Lácteos, Huevos', 40.00, 12, TRUE, TRUE, FALSE, 7);

-- PRODUCTOS DE "Muffins Caseros" (subcategoría, id = 9)
INSERT INTO producto (nombre, slug, descripcion, alergenos, precio_base, tiempo_preparacion_horas, disponible, destacado, es_de_temporada, categoria_id) VALUES
('Muffin artesanal', 'muffin-artesanal', 'Muffin de arándanos recién horneado', 'Gluten, Lácteos, Huevos', 8.00, 2, TRUE, FALSE, FALSE, 9),
('Muffin de chocolate', 'muffin-chocolate', 'Muffin con chips de chocolate', 'Gluten, Lácteos, Huevos, Chocolate', 9.00, 2, TRUE, FALSE, FALSE, 9);

-- PRODUCTOS DE "Cupcakes Decorados" (subcategoría, id = 8)
INSERT INTO producto (nombre, slug, descripcion, alergenos, precio_base, tiempo_preparacion_horas, disponible, destacado, es_de_temporada, categoria_id) VALUES
('Cupcake de vainilla', 'cupcake-vainilla', 'Cupcake de vainilla con frosting', 'Gluten, Lácteos, Huevos', 10.00, 3, TRUE, FALSE, FALSE, 8),
('Cupcake red velvet', 'cupcake-red-velvet', 'Cupcake red velvet con cream cheese', 'Gluten, Lácteos, Huevos', 12.00, 3, TRUE, FALSE, FALSE, 8);

-- PRODUCTOS DE "Tortas de Chocolate" (categoría_id = 4)
INSERT INTO producto (nombre, slug, descripcion, alergenos, precio_base, tiempo_preparacion_horas, disponible, destacado, es_de_temporada, categoria_id) VALUES
('Torta de chocolate', 'torta-chocolate-tradicional', 'Torta chocolate con ganache', 'Gluten, Lácteos, Huevos, Chocolate', 80.00, 24, TRUE, FALSE, FALSE, 4),
('Brownie cake', 'brownie-cake', 'Torta estilo brownie extra chocolatosa', 'Gluten, Lácteos, Huevos, Chocolate, Frutos secos', 75.00, 24, TRUE, FALSE, FALSE, 4);

-- PRODUCTOS DE "Bocaditos y Dulces Peruanos" (categoría_id = 5)
INSERT INTO producto (nombre, slug, descripcion, alergenos, precio_base, tiempo_preparacion_horas, disponible, destacado, es_de_temporada, categoria_id) VALUES
('Picarones', 'picarones', 'Picarones peruanos con miel', 'Gluten', 15.00, 2, TRUE, TRUE, FALSE, 5),
('Suspiro a la limeña', 'suspiro-limena', 'Postre limeño con merengue y manjar', 'Lácteos, Huevos', 18.00, 3, TRUE, TRUE, FALSE, 5),
('Mazamorra morada', 'mazamorra-morada', 'Mazamorra morada con arroz con leche', 'Lácteos', 12.00, 2, TRUE, FALSE, FALSE, 5);


-- 4. IMÁGENES DE PRODUCTOS
-- Todas las imágenes principales de los productos (es_principal = TRUE, orden = 1)

-- Imágenes de "Pies y Tartas"
INSERT INTO imagen (producto_id, url_imagen, texto_alternativo, es_principal, orden, descripcion) VALUES
(1, '/productos/pies-y-tartas/torta-zanahoria.png', 'Torta de zanahoria con glaseado de queso crema', TRUE, 1, 'Imagen principal'),
(2, '/productos/pies-y-tartas/torta-pecanas.png', 'Torta de pecanas con caramelo', TRUE, 1, 'Imagen principal'),
(3, '/productos/pies-y-tartas/pie-manzana.png', 'Pie de manzana casero', TRUE, 1, 'Imagen principal');

-- Imágenes de "Tortas Clásicas"
INSERT INTO imagen (producto_id, url_imagen, texto_alternativo, es_principal, orden, descripcion) VALUES
(4, '/productos/tortas-clasicas/torta-fresa.png', 'Torta de fresa con crema', TRUE, 1, 'Imagen principal'),
(5, '/productos/tortas-clasicas/torta-vainilla-clasica.png', 'Torta de vainilla clásica', TRUE, 1, 'Imagen principal');

-- Imágenes de "Postres Fríos"
INSERT INTO imagen (producto_id, url_imagen, texto_alternativo, es_principal, orden, descripcion) VALUES
(6, '/productos/postres-frios/tiramisu.png', 'Tiramisú italiano', TRUE, 1, 'Imagen principal'),
(7, '/productos/postres-frios/tres-leches.png', 'Postre tres leches', TRUE, 1, 'Imagen principal');

-- Imágenes de "Muffins Caseros"
INSERT INTO imagen (producto_id, url_imagen, texto_alternativo, es_principal, orden, descripcion) VALUES
(8, '/productos/muffins-caseros/muffin-artesanal.png', 'Muffin artesanal de arándanos', TRUE, 1, 'Imagen principal'),
(9, '/productos/muffins-caseros/muffin-chocolate.png', 'Muffin de chocolate', TRUE, 1, 'Imagen principal');

-- Imágenes de "Cupcakes Decorados"
INSERT INTO imagen (producto_id, url_imagen, texto_alternativo, es_principal, orden, descripcion) VALUES
(10, '/productos/cupcakes-decorados/cupcake-vainilla.png', 'Cupcake de vainilla decorado', TRUE, 1, 'Imagen principal'),
(11, '/productos/cupcakes-decorados/cupcake-red-velvet.png', 'Cupcake red velvet', TRUE, 1, 'Imagen principal');

-- Imágenes de "Tortas de Chocolate"
INSERT INTO imagen (producto_id, url_imagen, texto_alternativo, es_principal, orden, descripcion) VALUES
(12, '/productos/tortas-de-chocolate/torta-chocolate-tradicional.png', 'Torta de chocolate con ganache', TRUE, 1, 'Imagen principal'),
(13, '/productos/tortas-de-chocolate/brownie-cake.png', 'Brownie cake de chocolate', TRUE, 1, 'Imagen principal');

-- Imágenes de "Bocaditos y Dulces Peruanos"
INSERT INTO imagen (producto_id, url_imagen, texto_alternativo, es_principal, orden, descripcion) VALUES
(14, '/productos/bocaditos-y-dulces-peruanos/picarones.png', 'Picarones peruanos con miel de chancaca', TRUE, 1, 'Imagen principal'),
(15, '/productos/bocaditos-y-dulces-peruanos/suspiro-limena.png', 'Suspiro a la limeña tradicional', TRUE, 1, 'Imagen principal'),
(16, '/productos/bocaditos-y-dulces-peruanos/mazamorra-morada.png', 'Mazamorra morada con arroz con leche', TRUE, 1, 'Imagen principal');


-- 5. INVENTARIO (Tamaños y stock)

-- Torta de zanahoria (id = 1)
INSERT INTO inventario (id_producto, nombre_opcion, valor_opcion, precio_adicional, stock) VALUES
(1, 'Tamaño', 'Pequeño (6 porciones)', 0.00, 30),
(1, 'Tamaño', 'Grande (12 porciones)', 52.00, 24);

-- Torta de pecanas (id = 2)
INSERT INTO inventario (id_producto, nombre_opcion, valor_opcion, precio_adicional, stock) VALUES
(2, 'Tamaño', 'Pequeño (6 porciones)', 0.00, 28),
(2, 'Tamaño', 'Grande (12 porciones)', 52.00, 34);

-- Pie de manzana (id = 3)
INSERT INTO inventario (id_producto, nombre_opcion, valor_opcion, precio_adicional, stock) VALUES
(3, 'Tamaño', 'Personal', 0.00, 35),
(3, 'Tamaño', 'Familiar', 35.00, 20);

-- Torta de fresa (id = 4)
INSERT INTO inventario (id_producto, nombre_opcion, valor_opcion, precio_adicional, stock) VALUES
(4, 'Tamaño', 'Pequeño (8 porciones)', 0.00, 36),
(4, 'Tamaño', 'Grande (16 porciones)', 65.00, 23);

-- Torta de vainilla clásica (id = 5)
INSERT INTO inventario (id_producto, nombre_opcion, valor_opcion, precio_adicional, stock) VALUES
(5, 'Tamaño', 'Pequeño (8 porciones)', 0.00, 32),
(5, 'Tamaño', 'Grande (16 porciones)', 55.00, 26);

-- Tiramisú (id = 6)
INSERT INTO inventario (id_producto, nombre_opcion, valor_opcion, precio_adicional, stock) VALUES
(6, 'Tamaño', 'Personal (1 porción)', 0.00, 30),
(6, 'Tamaño', 'Mediano (4 porciones)', 60.00, 28),
(6, 'Tamaño', 'Grande (8 porciones)', 130.00, 34);

-- Tres leches (id = 7)
INSERT INTO inventario (id_producto, nombre_opcion, valor_opcion, precio_adicional, stock) VALUES
(7, 'Tamaño', 'Personal (1 porción)', 0.00, 25),
(7, 'Tamaño', 'Mediano (4 porciones)', 32.00, 32),
(7, 'Tamaño', 'Grande (8 porciones)', 72.00, 26);

-- Muffin artesanal (id = 8)
INSERT INTO inventario (id_producto, nombre_opcion, valor_opcion, precio_adicional, stock) VALUES
(8, 'Cantidad', 'Unidad', 0.00, 50),
(8, 'Cantidad', 'Pack 6 unidades', 10.00, 35);

-- Muffin de chocolate (id = 9)
INSERT INTO inventario (id_producto, nombre_opcion, valor_opcion, precio_adicional, stock) VALUES
(9, 'Cantidad', 'Unidad', 0.00, 45),
(9, 'Cantidad', 'Pack 6 unidades', 12.00, 32);

-- Cupcake de vainilla (id = 10)
INSERT INTO inventario (id_producto, nombre_opcion, valor_opcion, precio_adicional, stock) VALUES
(10, 'Cantidad', 'Unidad', 0.00, 40),
(10, 'Cantidad', 'Pack 6 unidades', 15.00, 40),
(10, 'Cantidad', 'Pack 12 unidades', 35.00, 25);

-- Cupcake red velvet (id = 11)
INSERT INTO inventario (id_producto, nombre_opcion, valor_opcion, precio_adicional, stock) VALUES
(11, 'Cantidad', 'Unidad', 0.00, 35),
(11, 'Cantidad', 'Pack 6 unidades', 18.00, 82),
(11, 'Cantidad', 'Pack 12 unidades', 40.00, 34);

-- Torta de chocolate tradicional (id = 12)
INSERT INTO inventario (id_producto, nombre_opcion, valor_opcion, precio_adicional, stock) VALUES
(12, 'Tamaño', 'Pequeño (8 porciones)', 0.00, 27),
(12, 'Tamaño', 'Grande (16 porciones)', 70.00, 23);

-- Brownie cake (id = 13)
INSERT INTO inventario (id_producto, nombre_opcion, valor_opcion, precio_adicional, stock) VALUES
(13, 'Tamaño', 'Pequeño (8 porciones)', 0.00, 33),
(13, 'Tamaño', 'Grande (16 porciones)', 65.00, 34);

-- Picarones (id = 14)
INSERT INTO inventario (id_producto, nombre_opcion, valor_opcion, precio_adicional, stock) VALUES
(14, 'Porción', '6 unidades', 0.00, 30),
(14, 'Porción', '12 unidades', 12.00, 20);

-- Suspiro a la limeña (id = 15)
INSERT INTO inventario (id_producto, nombre_opcion, valor_opcion, precio_adicional, stock) VALUES
(15, 'Tamaño', 'Individual', 0.00, 25),
(15, 'Tamaño', 'Mediano (4 porciones)', 35.00, 25),
(15, 'Tamaño', 'Grande (8 porciones)', 75.00, 30);

-- Mazamorra morada (id = 16)
INSERT INTO inventario (id_producto, nombre_opcion, valor_opcion, precio_adicional, stock) VALUES
(16, 'Porción', 'Individual', 0.00, 40),
(16, 'Porción', 'Familiar (4 porciones)', 20.00, 25);

