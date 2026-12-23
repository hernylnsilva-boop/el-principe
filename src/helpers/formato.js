const plata = (n) => "$ " + Math.round(n).toLocaleString("es-AR");
const numero = (n) => Number(n).toLocaleString("es-AR");
const cantidad = (unidad, n) => (unidad === "kg" ? `${numero(n)} kg` : String(n));
const importe = (precio, n) => (precio == null ? "A confirmar" : plata(precio * n));
// Kilos aproximados que entran en un monto; null si no se sabe el precio por kilo
const kilos = (p, monto) => (p.precio && (p.unidad === "kg" || /(^|\s)1 kg$/.test(p.detalle)) ? Math.round((monto / p.precio) * 10) / 10 : null);
// Renglón de un pedido, sea por cantidad o por monto
const importeItem = (i) => (i.monto ? plata(i.monto) : importe(i.precio, i.cantidad));
const cantidadItem = (i) => (!i.monto ? cantidad(i.unidad, i.cantidad) : plata(i.monto) + (i.cantidad ? ` (aprox. ${numero(i.cantidad)} kg)` : ""));
// Total con el agregado "+ a confirmar" cuando falta un precio o el envío
const total = (monto, falta) => (monto ? plata(monto) + (falta ? " + a confirmar" : "") : "A confirmar");
const fecha = (d) => new Date(d).toLocaleString("es-AR", { timeZone: "America/Argentina/Buenos_Aires", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

module.exports = { plata, numero, cantidad, importe, kilos, importeItem, cantidadItem, total, fecha };
