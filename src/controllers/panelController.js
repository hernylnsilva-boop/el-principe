const { validationResult } = require("express-validator");
const productoService = require("../services/productoService");
const pedidoService = require("../services/pedidoService");
const sucursalService = require("../services/sucursalService");
const dibujos = require("../data/dibujos");
const { ESTADOS } = require("../data/opciones");

const lista = (v) => [].concat(v ?? []).map(Number).filter(Boolean);
const errorDe = (req) => validationResult(req).array()[0]?.msg;

// ── Pedidos ──
const pedidos = async (req, res) => {
  const estado = Object.hasOwn(ESTADOS, String(req.query.estado)) ? req.query.estado : "";
  const sucursalId = Number(req.query.sucursal) || "";
  const [filas, sucursales] = await Promise.all([pedidoService.listar({ estado, sucursalId }), sucursalService.listar(true)]);
  res.render("admin/pedidos", { titulo: "Pedidos", pedidos: filas, sucursales, estados: ESTADOS, estado, sucursalId, mapa: pedidoService.mapa, total: pedidoService.total });
};
const cambiarEstado = async (req, res) => {
  if (Object.hasOwn(ESTADOS, String(req.body.estado))) await pedidoService.cambiarEstado(Number(req.params.id) || 0, req.body.estado);
  const q = new URLSearchParams({ estado: String(req.body.filtroEstado || ""), sucursal: String(req.body.filtroSucursal || "") });
  res.redirect(`/admin?${q}`);
};

// ── Productos ──
const productos = async (req, res) => {
  const [categorias, sucursales] = await Promise.all([productoService.listarPanel(), sucursalService.listar(true)]);
  res.render("admin/productos", { titulo: "Productos", categorias, sucursales });
};
const cambiarPrecio = async (req, res) => {
  const mensaje = errorDe(req);
  if (mensaje) return res.status(422).json({ ok: false, mensaje });
  await productoService.cambiarPrecio(Number(req.params.id) || 0, req.body.precio ? Number(req.body.precio) : null);
  res.json({ ok: true });
};
async function formProducto(res, producto, sinStock, error = null) {
  const [categorias, sucursales] = await Promise.all([productoService.listarCategorias(), sucursalService.listar(true)]);
  res.status(error ? 422 : 200).render("admin/producto-form", {
    titulo: producto.id ? "Editar producto" : "Producto nuevo", producto, sinStock, categorias, sucursales, dibujos: Object.keys(dibujos), error,
  });
}
const nuevo = (req, res) => formProducto(res, { activo: true, unidad: "unidad", categoriaId: Number(req.query.categoria) || null }, []);
const editar = async (req, res, next) => {
  const p = await productoService.obtener(Number(req.params.id) || 0);
  return p ? formProducto(res, p.get(), p.sinStock.map((s) => s.id)) : next();
};
const guardar = async (req, res, next) => {
  const b = req.body;
  const id = Number(req.params.id) || null;
  const datos = {
    nombre: b.nombre, detalle: b.detalle, categoriaId: Number(b.categoriaId), precio: b.precio ? Number(b.precio) : null,
    unidad: b.unidad, porMonto: b.porMonto === "1", pregunta: b.pregunta || null, dibujo: Object.hasOwn(dibujos, String(b.dibujo)) ? b.dibujo : null, activo: b.activo === "1",
  };
  const sinStock = lista(b.sinStock);
  const error = errorDe(req);
  if (error) {
    if (req.file) await productoService.borrarFoto(req.file.filename);
    return formProducto(res, { ...datos, id }, sinStock, error);
  }
  try {
    if (!(await productoService.guardar(id, datos, sinStock, req.file))) return next();
  } catch (e) {
    if (req.file) await productoService.borrarFoto(req.file.filename);
    throw e;
  }
  req.session.aviso = `Guardado: ${datos.nombre}.`;
  res.redirect("/admin/productos");
};
const eliminar = async (req, res) => {
  await productoService.eliminar(Number(req.params.id) || 0);
  req.session.aviso = "Producto eliminado.";
  res.redirect("/admin/productos");
};

// ── Sucursales ──
async function verSucursales(res, error = null) {
  const [sucursales, categorias] = await Promise.all([sucursalService.listar(true), productoService.listarCategorias()]);
  res.status(error ? 422 : 200).render("admin/sucursales", { titulo: "Sucursales", sucursales, categorias, error });
}
const sucursales = (req, res) => verSucursales(res);
const guardarSucursal = async (req, res, next) => {
  const s = await sucursalService.obtener(Number(req.params.id) || 0);
  if (!s) return next();
  const error = errorDe(req);
  if (error) return verSucursales(res, `${s.nombre}: ${error}`);
  const b = req.body;
  await s.update({
    nombre: b.nombre, direccion: b.direccion, horario: b.horario, vende: b.vende, whatsapp: b.whatsapp, lat: b.lat, lng: b.lng,
    envio: b.envio === "" || b.envio == null ? null : Number(b.envio), radioKm: b.radioKm || null, activa: b.activa === "1",
  });
  await s.setExcluidas(lista(b.excluidas));
  req.session.aviso = `Guardado: ${s.nombre}.`;
  res.redirect("/admin/sucursales");
};

module.exports = { pedidos, cambiarEstado, productos, cambiarPrecio, nuevo, editar, guardar, eliminar, sucursales, guardarSucursal };
