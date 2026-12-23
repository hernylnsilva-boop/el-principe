CREATE TABLE IF NOT EXISTS sucursales (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(60) NOT NULL UNIQUE,
  nombre VARCHAR(80) NOT NULL,
  direccion VARCHAR(160) NOT NULL,
  ciudad VARCHAR(80) NOT NULL,
  vende VARCHAR(120) NOT NULL DEFAULT '',
  horario VARCHAR(200) NOT NULL DEFAULT '',
  whatsapp VARCHAR(20) NOT NULL,
  lat DECIMAL(10,7) NOT NULL,
  lng DECIMAL(10,7) NOT NULL,
  radio_km DECIMAL(5,1) NULL COMMENT 'NULL = sin límite',
  envio INT UNSIGNED NULL COMMENT 'NULL = a confirmar',
  activa TINYINT(1) NOT NULL DEFAULT 1,
  orden INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS categorias (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(60) NOT NULL UNIQUE,
  nombre VARCHAR(80) NOT NULL,
  orden INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS productos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  categoria_id INT UNSIGNED NOT NULL,
  nombre VARCHAR(140) NOT NULL,
  detalle VARCHAR(300) NOT NULL DEFAULT '',
  precio INT UNSIGNED NULL COMMENT 'NULL = precio a confirmar',
  unidad ENUM('unidad','kg') NOT NULL DEFAULT 'unidad',
  por_monto TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Se puede pedir por plata: $ 15.000 de milanesas',
  pregunta VARCHAR(160) NULL COMMENT 'Lo que el cliente debe aclarar',
  dibujo VARCHAR(30) NULL,
  foto VARCHAR(160) NULL,
  foto_recortada TINYINT(1) NOT NULL DEFAULT 0,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  orden INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_producto_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Categorías que una sucursal NO vende
CREATE TABLE IF NOT EXISTS sucursal_categoria_excluida (
  sucursal_id INT UNSIGNED NOT NULL,
  categoria_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (sucursal_id, categoria_id),
  FOREIGN KEY (sucursal_id) REFERENCES sucursales(id) ON DELETE CASCADE,
  FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Productos sin stock en una sucursal
CREATE TABLE IF NOT EXISTS producto_sin_stock (
  producto_id INT UNSIGNED NOT NULL,
  sucursal_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (producto_id, sucursal_id),
  FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
  FOREIGN KEY (sucursal_id) REFERENCES sucursales(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS pedidos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  sucursal_id INT UNSIGNED NOT NULL,
  estado ENUM('nuevo','preparando','enviado','entregado','cancelado') NOT NULL DEFAULT 'nuevo',
  modo ENUM('envio','retiro') NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  telefono VARCHAR(40) NOT NULL,
  direccion VARCHAR(200) NOT NULL DEFAULT '',
  localidad VARCHAR(100) NOT NULL DEFAULT '',
  piso VARCHAR(60) NOT NULL DEFAULT '',
  indicaciones VARCHAR(200) NOT NULL DEFAULT '',
  lat DECIMAL(10,7) NULL,
  lng DECIMAL(10,7) NULL,
  pago VARCHAR(40) NOT NULL,
  notas VARCHAR(500) NOT NULL DEFAULT '',
  subtotal INT UNSIGNED NOT NULL,
  envio INT UNSIGNED NULL,
  a_confirmar TINYINT(1) NOT NULL DEFAULT 0,
  creado_en DATETIME NOT NULL,
  INDEX idx_pedidos_estado (estado, creado_en),
  CONSTRAINT fk_pedido_sucursal FOREIGN KEY (sucursal_id) REFERENCES sucursales(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Copia nombre y precio: el pedido no cambia si después cambia el producto
CREATE TABLE IF NOT EXISTS pedido_items (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pedido_id INT UNSIGNED NOT NULL,
  producto_id INT UNSIGNED NULL,
  nombre VARCHAR(140) NOT NULL,
  unidad ENUM('unidad','kg') NOT NULL,
  precio INT UNSIGNED NULL,
  cantidad DECIMAL(6,1) NOT NULL COMMENT 'Si se pidió por monto: kilos aproximados, 0 = no se sabe',
  monto INT UNSIGNED NULL COMMENT 'Pedido por plata en vez de por cantidad',
  aclaracion VARCHAR(200) NOT NULL DEFAULT '',
  CONSTRAINT fk_item_pedido FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
  CONSTRAINT fk_item_producto FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS usuarios (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(160) NOT NULL UNIQUE,
  clave VARCHAR(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sesiones (
  sid VARCHAR(64) PRIMARY KEY,
  expires DATETIME NULL,
  data TEXT NULL,
  INDEX idx_sesiones_expires (expires)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
