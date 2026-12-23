"use strict";
for (const i of document.querySelectorAll("[data-precio]")) {
  let guardado = i.value;
  i.addEventListener("change", async () => {
    const precio = i.value.replace(/[.\s$]/g, "");
    if (precio === guardado) { i.value = guardado; return; }
    i.disabled = true;
    const r = await pedirJson(`/admin/productos/${i.dataset.precio}/precio`, "PATCH", { precio });
    i.disabled = false;
    if (r.ok) guardado = precio;
    i.value = guardado;
    if (r.ok) avisar("Precio guardado.");
  });
  i.addEventListener("keydown", (e) => { if (e.key === "Enter") i.blur(); });
}
const normal = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
$("buscar")?.addEventListener("input", (e) => {
  const q = normal(e.target.value.trim());
  for (const g of document.querySelectorAll(".grupo")) {
    let ver = 0;
    for (const f of g.querySelectorAll(".fila")) { f.hidden = !normal(f.querySelector("a").textContent).includes(q); if (!f.hidden) ver++; }
    g.hidden = !!q && !ver;
  }
});
for (const f of document.querySelectorAll("[data-confirmar]")) {
  f.addEventListener("submit", (e) => { if (!confirm(f.dataset.confirmar)) e.preventDefault(); });
}
