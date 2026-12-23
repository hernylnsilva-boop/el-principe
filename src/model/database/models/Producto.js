module.exports = (sequelize, T) => sequelize.define("Producto", {
  categoriaId: T.INTEGER.UNSIGNED,
  nombre: T.STRING(140),
  detalle: T.STRING(300),
  precio: T.INTEGER.UNSIGNED,
  unidad: T.ENUM("unidad", "kg"),
  porMonto: T.BOOLEAN,
  pregunta: T.STRING(160),
  dibujo: T.STRING(30),
  foto: T.STRING(160),
  fotoRecortada: T.BOOLEAN,
  activo: T.BOOLEAN,
  orden: T.INTEGER,
}, { tableName: "productos" });
