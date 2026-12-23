const decimal = require("../../../helpers/decimal");

module.exports = (sequelize, T) => sequelize.define("Pedido", {
  sucursalId: T.INTEGER.UNSIGNED,
  estado: T.ENUM("nuevo", "preparando", "enviado", "entregado", "cancelado"),
  modo: T.ENUM("envio", "retiro"),
  nombre: T.STRING(100),
  telefono: T.STRING(40),
  direccion: T.STRING(200),
  localidad: T.STRING(100),
  piso: T.STRING(60),
  indicaciones: T.STRING(200),
  lat: { type: T.DECIMAL(10, 7), get: decimal("lat") },
  lng: { type: T.DECIMAL(10, 7), get: decimal("lng") },
  pago: T.STRING(40),
  notas: T.STRING(500),
  subtotal: T.INTEGER.UNSIGNED,
  envio: T.INTEGER.UNSIGNED,
  aConfirmar: T.BOOLEAN,
  creadoEn: { type: T.DATE, defaultValue: T.NOW },
}, { tableName: "pedidos" });
