const fs = require("fs/promises");
const path = require("path");
const { Categoria, Producto, sequelize } = require("../model/database/models");

const DIR_FOTOS = path.join(__dirname, "../../public/img/productos");

const vendeCategoria = (sucursal, categoriaId) => !sucursal.excluidas.some((c) => c.id === categoriaId);
const disponible = (producto, sucursal) => !!producto && producto.activo
  && vendeCategoria(sucursal, producto.categoriaId)
  && !producto.sinStock.some((s) => s.id === sucursal.id);

// Catálogo de una sucursal: sin las categorías que no vende y marcando lo agotado
async function catalogo(sucursal) {
  const categorias = await Categoria.findAll({
    include: { association: "productos", where: { activo: true }, include: "sinStock" },
    order: ["orden", ["productos", "orden", "ASC"], ["productos", "id", "ASC"]],
  });
  return categorias.filter((c) => vendeCategoria(sucursal, c.id))
    .map((c) => ({ id: c.id, slug: c.slug, nombre: c.nombre, productos: c.productos.map((p) => ({ ...p.get(), hay: disponible(p, sucursal) })) }));
}

const listarCategorias = () => Categoria.findAll({ order: ["orden"] });
const listarPanel = () => Categoria.findAll({
  include: { association: "productos", required: false, include: "sinStock" },
  order: ["orden", ["productos", "orden", "ASC"], ["productos", "id", "ASC"]],
});
const obtener = (id) => Producto.findByPk(id, { include: "sinStock" });
const obtenerVarios = (ids) => Producto.findAll({ where: { id: ids }, include: "sinStock" });

// Solo borra fotos subidas desde el panel (producto-...), nunca las originales
async function borrarFoto(foto) {
  if (foto && /^producto-[\w-]+\.\w+$/.test(foto)) await fs.rm(path.join(DIR_FOTOS, foto), { force: true });
}

async function guardar(id, datos, sinStock, archivo) {
  const producto = id ? await obtener(id) : null;
  if (id && !producto) return null;
  const fotoVieja = producto?.foto;
  if (archivo) Object.assign(datos, { foto: archivo.filename, fotoRecortada: false });
  const guardado = await sequelize.transaction(async (transaction) => {
    const p = producto
      ? await producto.update(datos, { transaction })
      : await Producto.create({ ...datos, orden: (await Producto.max("orden", { transaction }) || 0) + 1 }, { transaction });
    await p.setSinStock(sinStock, { transaction });
    return p;
  });
  if (archivo) await borrarFoto(fotoVieja);
  return guardado;
}

const cambiarPrecio = (id, precio) => Producto.update({ precio }, { where: { id } });

async function eliminar(id) {
  const p = await obtener(id);
  if (!p) return;
  await p.destroy();
  await borrarFoto(p.foto);
}

module.exports = { catalogo, disponible, listarCategorias, listarPanel, obtener, obtenerVarios, guardar, cambiarPrecio, eliminar, borrarFoto, DIR_FOTOS };
