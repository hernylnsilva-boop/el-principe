const { Pedido, PedidoItem, sequelize } = require("../model/database/models");
const f = require("../helpers/formato");

const crear = (datos, items) => sequelize.transaction(async (transaction) => {
  const pedido = await Pedido.create(datos, { transaction });
  await PedidoItem.bulkCreate(items.map((i) => ({ ...i, pedidoId: pedido.id })), { transaction });
  return pedido.id;
});

const obtener = (id) => Pedido.findByPk(id, { include: ["items", "sucursal"] });

const listar = ({ estado, sucursalId }) => {
  const where = {};
  if (estado) where.estado = estado;
  if (sucursalId) where.sucursalId = sucursalId;
  return Pedido.findAll({ where, include: ["items", "sucursal"], order: [["id", "DESC"]], limit: 100 });
};

const cambiarEstado = (id, estado) => Pedido.update({ estado }, { where: { id } });

const total = (p) => f.total(p.subtotal + (p.envio || 0), p.aConfirmar);
const mapa = (p) => (p.lat == null ? null : `https://www.google.com/maps?q=${p.lat.toFixed(6)},${p.lng.toFixed(6)}`);

function linkWhatsapp(p) {
  const lineas = [
    `*Pedido #${p.id} para El Príncipe, sucursal ${p.sucursal.nombre}*`, "",
    ...p.items.map((i) => `• ${i.monto ? `${f.cantidadItem(i)} de ${i.nombre}` : `${i.unidad === "kg" ? `${f.cantidad("kg", i.cantidad)} de` : `${i.cantidad} x`} ${i.nombre}: ${f.importe(i.precio, i.cantidad).toLowerCase()}`}${i.aclaracion ? ` (${i.aclaracion})` : ""}`), "",
    `Subtotal: ${f.plata(p.subtotal)}`,
    p.modo === "envio" && `Envío: ${p.envio == null ? "a confirmar" : f.plata(p.envio)}`,
    `*Total: ${total(p)}*`, "",
    `Nombre: ${p.nombre}`, `Teléfono: ${p.telefono}`,
    ...(p.modo === "envio"
      ? [`Dirección: ${[p.direccion, p.piso, p.localidad].filter(Boolean).join(", ")}`, !!p.indicaciones && `Indicaciones: ${p.indicaciones}`, !!mapa(p) && `Ubicación: ${mapa(p)}`]
      : ["Retira en el local"]),
    `Paga con: ${p.pago}`, !!p.notas && `Aclaraciones: ${p.notas}`,
  ].filter((l) => typeof l === "string");
  return `https://wa.me/${p.sucursal.whatsapp}?text=${encodeURIComponent(lineas.join("\n"))}`;
}

module.exports = { crear, obtener, listar, cambiarEstado, linkWhatsapp, mapa, total };
