const carritoService = require("../services/carritoService");
const { plata } = require("../helpers/formato");

const vista = (app, nombre, datos) => new Promise((ok, mal) => app.render(nombre, datos, (e, html) => (e ? mal(e) : ok(html))));

// PATCH /carrito/item/:id  { sentido: 1 | -1 } o { monto }  → devuelve los pedazos de HTML que cambian
const cambiar = async (req, res) => {
  const { sentido, monto } = req.body || {};
  const id = Number(req.params.id) || 0;
  const { min, max } = carritoService.MONTO;
  if (monto !== undefined && monto !== 0 && !(Number.isInteger(monto) && monto >= min && monto <= max)) {
    return res.status(422).json({ ok: false, mensaje: `El monto tiene que ser entre ${plata(min)} y ${plata(max)}.` });
  }
  const r = monto !== undefined
    ? await carritoService.ponerMonto(req.session, req.sucursal, id, monto)
    : await carritoService.cambiar(req.session, req.sucursal, id, Number(sentido) < 0 ? -1 : 1);
  if (!r) return res.status(404).json({ ok: false, mensaje: "Ese producto ya no está disponible." });
  const resumen = await carritoService.resumen(req.session, req.sucursal);
  const datos = { resumen, sucursal: req.sucursal };
  const [control, barra, detalle] = await Promise.all([
    vista(req.app, "partials/cantidad", { p: r.producto, n: r.valor }),
    vista(req.app, "partials/barra", datos),
    vista(req.app, "partials/resumen", datos),
  ]);
  res.json({ ok: true, control, barra, detalle, vacio: !resumen.items.length });
};

module.exports = { cambiar };
