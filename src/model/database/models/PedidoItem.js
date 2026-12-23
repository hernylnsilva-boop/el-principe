const decimal = require("../../../helpers/decimal");

module.exports = (sequelize, T) => sequelize.define("PedidoItem", {
  pedidoId: T.INTEGER.UNSIGNED,
  productoId: T.INTEGER.UNSIGNED,
  nombre: T.STRING(140),
  unidad: T.ENUM("unidad", "kg"),
  precio: T.INTEGER.UNSIGNED,
  cantidad: { type: T.DECIMAL(6, 1), get: decimal("cantidad") },
  monto: T.INTEGER.UNSIGNED,
  aclaracion: T.STRING(200),
}, { tableName: "pedido_items" });
