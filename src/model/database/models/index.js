const { Sequelize, DataTypes } = require("sequelize");
const config = require("../config/config");

const sequelize = new Sequelize(config);
const db = { sequelize };
for (const n of ["Sucursal", "Categoria", "Producto", "Pedido", "PedidoItem", "Usuario"]) {
  db[n] = require(`./${n}`)(sequelize, DataTypes);
}
const { Sucursal, Categoria, Producto, Pedido, PedidoItem } = db;

Categoria.hasMany(Producto, { as: "productos", foreignKey: "categoriaId" });
Producto.belongsTo(Categoria, { as: "categoria", foreignKey: "categoriaId" });

const excluida = { through: "sucursal_categoria_excluida", timestamps: false };
Sucursal.belongsToMany(Categoria, { ...excluida, as: "excluidas", foreignKey: "sucursal_id", otherKey: "categoria_id" });

const sinStock = { through: "producto_sin_stock", timestamps: false };
Producto.belongsToMany(Sucursal, { ...sinStock, as: "sinStock", foreignKey: "producto_id", otherKey: "sucursal_id" });

Pedido.belongsTo(Sucursal, { as: "sucursal", foreignKey: "sucursalId" });
Pedido.hasMany(PedidoItem, { as: "items", foreignKey: "pedidoId" });
PedidoItem.belongsTo(Pedido, { foreignKey: "pedidoId" });

module.exports = db;
