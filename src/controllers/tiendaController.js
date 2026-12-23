const sucursalService = require("../services/sucursalService");
const productoService = require("../services/productoService");
const carritoService = require("../services/carritoService");

const inicio = async (req, res) => {
  res.render("inicio", { titulo: "Pedidos online", sucursales: await sucursalService.listar(), elegida: req.session.sucursalId });
};

const elegirSucursal = async (req, res) => {
  const sucursal = await sucursalService.obtenerActiva(Number(req.body.id) || 0);
  if (!sucursal) return res.redirect("/");
  req.session.sucursalId = sucursal.id;
  const { quitados } = await carritoService.resumen(req.session, sucursal);
  if (quitados.length) req.session.aviso = `En ${sucursal.nombre} no hay ${quitados.join(", ")}. Lo sacamos del pedido.`;
  res.redirect("/productos");
};

const productos = async (req, res) => {
  const [categorias, resumen] = await Promise.all([
    productoService.catalogo(req.sucursal), carritoService.resumen(req.session, req.sucursal),
  ]);
  const cantidades = Object.fromEntries(resumen.items.map((i) => [i.producto.id, i.valor]));
  res.render("productos", { titulo: `Productos en ${req.sucursal.nombre}`, categorias, cantidades, resumen });
};

module.exports = { inicio, elegirSucursal, productos };
