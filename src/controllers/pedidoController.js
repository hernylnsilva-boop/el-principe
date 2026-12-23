const { validationResult } = require("express-validator");
const carritoService = require("../services/carritoService");
const pedidoService = require("../services/pedidoService");
const distancia = require("../helpers/distancia");
const { numero } = require("../helpers/formato");
const { PAGOS } = require("../data/opciones");

const CAMPOS = ["nombre", "tel", "dir", "loc", "piso", "ref"];

function mostrar(req, res, resumen, valores, errores = {}) {
  res.status(Object.keys(errores).length ? 422 : 200)
    .render("pedido", { titulo: "Tu pedido", resumen, valores, errores, pagos: PAGOS, conMapa: true });
}

const formulario = async (req, res) => {
  const resumen = await carritoService.resumen(req.session, req.sucursal);
  mostrar(req, res, resumen, { modo: "envio", ...req.session.cliente });
};

const confirmar = async (req, res) => {
  const suc = req.sucursal;
  const resumen = await carritoService.resumen(req.session, suc);
  if (!resumen.items.length) return res.redirect("/productos");
  if (resumen.quitados.length) {
    req.session.aviso = `Se agotó ${resumen.quitados.join(", ")}. Revisá el pedido antes de confirmar.`;
    return res.redirect("/pedido");
  }

  const v = req.body;
  const errores = Object.fromEntries(validationResult(req).array({ onlyFirstError: true }).map((e) => [e.path, e.msg]));
  if (errores.lat || errores.lng) errores.mapa = errores.lat || errores.lng;
  const envio = v.modo === "envio";
  const punto = envio && v.lat && v.lng ? { lat: Number(v.lat), lng: Number(v.lng) } : null;
  if (envio && !errores.mapa) {
    // sinMapa: el mapa no cargó en ese teléfono; alcanza con la dirección escrita
    if (!punto && v.sinMapa !== "1") errores.mapa = "Marcá en el mapa dónde lo llevamos.";
    else if (punto && suc.radioKm != null && distancia(punto, suc) > suc.radioKm) {
      errores.mapa = `Ese punto está a ${numero(distancia(punto, suc).toFixed(1))} km y ${suc.nombre} llega hasta ${numero(suc.radioKm)} km. Probá otra sucursal o retirá en el local.`;
    }
  }
  const aclaraciones = {};
  for (const { producto: p } of resumen.items) {
    if (!p.pregunta) continue;
    aclaraciones[p.id] = String(v[`aclaracion_${p.id}`] || "").trim().slice(0, 200);
    if (!aclaraciones[p.id]) errores[`aclaracion_${p.id}`] = "Contanos qué elegís.";
  }
  if (Object.keys(errores).length) return mostrar(req, res, resumen, v, errores);

  const id = await pedidoService.crear({
    sucursalId: suc.id, modo: v.modo, nombre: v.nombre, telefono: v.tel,
    direccion: envio ? v.dir : "", localidad: envio ? v.loc : "", piso: envio ? v.piso : "", indicaciones: envio ? v.ref : "",
    lat: punto?.lat ?? null, lng: punto?.lng ?? null, pago: v.pago, notas: v.notas,
    subtotal: resumen.subtotal, envio: envio ? suc.envio : 0,
    aConfirmar: resumen.faltaPrecio || (envio && suc.envio == null),
  }, resumen.items.map(({ producto: p, cantidad, monto }) => ({
    productoId: p.id, nombre: p.nombre, unidad: p.unidad, precio: p.precio, cantidad, monto, aclaracion: aclaraciones[p.id] || "",
  })));

  req.session.cliente = Object.fromEntries(CAMPOS.map((c) => [c, v[c]]));
  req.session.carrito = {};
  req.session.ultimoPedido = id;
  res.redirect("/pedido/listo");
};

const listo = async (req, res) => {
  const pedido = req.session.ultimoPedido && (await pedidoService.obtener(req.session.ultimoPedido));
  if (!pedido) return res.redirect("/");
  res.render("pedido-listo", { titulo: "Enviá tu pedido", pedido, total: pedidoService.total(pedido), link: pedidoService.linkWhatsapp(pedido) });
};

module.exports = { formulario, confirmar, listo };
