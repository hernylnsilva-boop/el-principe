const decimal = require("../../../helpers/decimal");

module.exports = (sequelize, T) => sequelize.define("Sucursal", {
  slug: T.STRING(60),
  nombre: T.STRING(80),
  direccion: T.STRING(160),
  ciudad: T.STRING(80),
  vende: T.STRING(120),
  horario: T.STRING(200),
  whatsapp: T.STRING(20),
  lat: { type: T.DECIMAL(10, 7), get: decimal("lat") },
  lng: { type: T.DECIMAL(10, 7), get: decimal("lng") },
  radioKm: { type: T.DECIMAL(5, 1), get: decimal("radioKm") },
  envio: T.INTEGER.UNSIGNED,
  activa: T.BOOLEAN,
  orden: T.INTEGER,
}, { tableName: "sucursales" });
