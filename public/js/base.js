"use strict";
const $ = (id) => document.getElementById(id);
let avisoTimer;
function avisar(texto) {
  const a = $("aviso");
  if (texto) a.textContent = texto;
  a.hidden = false;
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => { a.hidden = true; }, 5000);
}
if (!$("aviso").hidden) avisar();

async function pedirJson(url, method, datos) {
  try {
    const r = await fetch(url, { method, headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(datos) });
    const j = await r.json();
    if (!j.ok) avisar(j.mensaje);
    return j;
  } catch {
    avisar("No hay conexión. Probá de nuevo.");
    return { ok: false };
  }
}

// Botones + y − del carrito. De a uno por vez, para que los toques rápidos no se pisen.
let cola = Promise.resolve();
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-sentido], [data-monto]");
  if (!b) return;
  const { id, sentido, monto } = b.dataset;
  cambiarItem(id, monto ? { monto: Number(monto) } : { sentido: Number(sentido) });
});
function cambiarItem(id, datos) {
  cola = cola.then(async () => {
    const r = await pedirJson(`/carrito/item/${id}`, "PATCH", datos);
    if (r.ok) document.dispatchEvent(new CustomEvent("carrito", { detail: { ...r, id, sentido: datos.sentido } }));
  });
}

// Pedir por monto: "$ 15.000 de milanesas". Acepta 15000 y 15.000
const leerMonto = (t) => Number(t.replace(/,\d{0,2}$/, "").replace(/\D/g, ""));
document.addEventListener("click", (e) => {
  const b = e.target.closest(".abrirMonto");
  if (!b) return;
  const f = b.nextElementSibling;
  f.hidden = !f.hidden;
  b.setAttribute("aria-expanded", String(!f.hidden));
  b.dataset.texto ||= b.textContent;
  b.textContent = f.hidden ? b.dataset.texto : "Cancelar";
  if (!f.hidden) f.querySelector("input").select();
});
document.addEventListener("input", (e) => {
  const f = e.target.closest("form.monto");
  if (!f) return;
  const m = leerMonto(e.target.value);
  const kg = f.dataset.kilo ? Math.round((m / f.dataset.kilo) * 10) / 10 : 0;
  f.querySelector("p").textContent = kg ? `Son aprox. ${kg.toLocaleString("es-AR")} kg` : "";
});
document.addEventListener("submit", (e) => {
  const f = e.target.closest("form.monto");
  if (!f) return;
  e.preventDefault();
  const m = leerMonto(f.querySelector("input").value);
  if (m) cambiarItem(f.dataset.id, { monto: m });
  else { f.querySelector("p").textContent = "Escribí el monto en pesos."; f.querySelector("input").focus(); }
});
function enfocar(caja, id, sentido) {
  (caja.querySelector(`[data-id="${id}"][data-sentido="${sentido}"]`) || caja.querySelector("button"))?.focus({ preventScroll: true });
}
