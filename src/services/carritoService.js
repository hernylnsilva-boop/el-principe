// El carrito vive en la sesión como { idProducto: cantidad } o { idProducto: { monto } } si se pide por plata. Los precios salen siempre de la base.
const productoService = require("./productoService");

const { kilos } = require("../helpers/formato");

const MAXIMO = 200;
const MONTO = { min: 1000, max: 500000 };
const paso = (p) => (p.unidad === "kg" ? 0.5 : 1);

async function resumen(session, sucursal) {
  const carrito = session.carrito || {};
  const ids = Object.keys(carrito).map(Number);
  const productos = ids.length ? await productoService.obtenerVarios(ids) : [];
  const porId = new Map(productos.map((p) => [p.id, p]));
  const quitados = [];
  const items = [];
  for (const id of ids) {
    const p = porId.get(id);
    const valor = carrito[id]; // lo que se muestra en el control: número o { monto }
    const monto = valor.monto || null;
    if (productoService.disponible(p, sucursal) && (!monto || p.porMonto)) {
      const cantidad = monto ? kilos(p, monto) || 0 : valor;
      const importe = monto || (p.precio == null ? null : Math.round(p.precio * cantidad));
      items.push({ producto: p, valor, cantidad, monto, importe });
    }
    else { delete carrito[id]; if (p) quitados.push(p.nombre); }
  }
  const subtotal = items.reduce((t, i) => t + (i.importe || 0), 0);
  return { items, subtotal, faltaPrecio: items.some((i) => i.importe == null), quitados };
}

async function cambiar(session, sucursal, id, sentido) {
  const p = await productoService.obtener(id);
  if (!productoService.disponible(p, sucursal)) return null;
  session.carrito ||= {};
  const n = Math.min(MAXIMO, Math.max(0, (Number(session.carrito[id]) || 0) + sentido * paso(p)));
  if (n) session.carrito[id] = n; else delete session.carrito[id];
  return { producto: p, valor: n };
}

// Monto 0 saca el producto del carrito
async function ponerMonto(session, sucursal, id, monto) {
  const p = await productoService.obtener(id);
  if (!productoService.disponible(p, sucursal) || !p.porMonto) return null;
  session.carrito ||= {};
  if (monto) session.carrito[id] = { monto }; else delete session.carrito[id];
  return { producto: p, valor: session.carrito[id] };
}

module.exports = { resumen, cambiar, ponerMonto, MONTO };
