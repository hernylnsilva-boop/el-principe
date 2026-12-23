module.exports = (sequelize, T) => sequelize.define("Usuario", {
  email: T.STRING(160),
  clave: T.STRING(100),
}, { tableName: "usuarios" });
