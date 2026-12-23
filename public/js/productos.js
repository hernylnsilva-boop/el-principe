"use strict";
document.addEventListener("carrito", ({ detail: d }) => {
  const caja = document.querySelector(`[data-control="${d.id}"]`);
  caja.innerHTML = d.control;
  $("barra").innerHTML = d.barra;
  enfocar(caja, d.id, d.sentido);
});

const normal = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const secciones = [...document.querySelectorAll("#lista section")];
const links = [...$("cats").children];
$("lista").addEventListener("click", (e) => {
  const b = e.target.closest(".mas");
  if (!b) return;
  const s = b.closest("section");
  s.classList.add("abierta");
  s.querySelector(".extra button")?.focus({ preventScroll: true });
});
$("buscar").addEventListener("input", (e) => {
  const palabras = normal(e.target.value).split(/\s+/).filter(Boolean);
  $("lista").classList.toggle("buscando", palabras.length > 0); // al buscar se mira en todos los productos
  for (const s of secciones) {
    let ver = 0;
    for (const p of s.querySelectorAll(".prod")) {
      p.hidden = !palabras.every((x) => p.dataset.texto.includes(x));
      if (!p.hidden) ver++;
    }
    s.hidden = !ver;
    const l = links.find((a) => a.hash === `#${s.id}`);
    if (l) l.hidden = !ver;
  }
  $("nada").hidden = secciones.some((s) => !s.hidden);
});

function marcarCategoria() {
  const visibles = secciones.filter((s) => !s.hidden);
  if (!visibles.length) return;
  let act = visibles.filter((s) => s.getBoundingClientRect().top < 180).pop() || visibles[0];
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) act = visibles.at(-1);
  const link = links.find((a) => a.hash === `#${act.id}`);
  if (!link || link.classList.contains("on")) return;
  links.forEach((a) => a.classList.toggle("on", a === link));
  $("cats").scrollTo({ left: link.offsetLeft - 60, behavior: "smooth" });
}
addEventListener("scroll", marcarCategoria, { passive: true });

// Si se vuelve con "atrás", el navegador puede mostrar cantidades viejas
addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });
