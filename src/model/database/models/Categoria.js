module.exports = (sequelize, T) => sequelize.define("Categoria", {
  slug: T.STRING(60),
  nombre: T.STRING(80),
  orden: T.INTEGER,
}, { tableName: "categorias" });
