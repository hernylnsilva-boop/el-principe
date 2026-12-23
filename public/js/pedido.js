"use strict";
const caja = $("mapa");
const suc = { lat: Number(caja.dataset.lat), lng: Number(caja.dataset.lng), radio: Number(caja.dataset.radio) || null, ciudad: caja.dataset.ciudad, nombre: caja.dataset.sucursal };
const modo = () => document.querySelector('[name="modo"]:checked').value;
let punto = $("lat").value && $("lng").value ? { lat: Number($("lat").value), lng: Number($("lng").value) } : null;
let mapa, pin, busqueda = 0;

function aplicarModo() {
  for (const el of document.querySelectorAll("[data-modo]")) el.hidden = el.dataset.modo !== modo();
  if (modo() === "envio") armarMapa();
}
document.querySelectorAll('[name="modo"]').forEach((r) => r.addEventListener("change", aplicarModo));

document.addEventListener("carrito", ({ detail: d }) => {
  if (d.vacio) return location.reload();
  $("resumen").innerHTML = d.detalle;
  for (const p of document.querySelectorAll("[data-pregunta]")) {
    if (!$("resumen").querySelector(`[data-id="${p.dataset.pregunta}"]`)) p.remove();
  }
  aplicarModo();
  enfocar($("resumen"), d.id, d.sentido);
});

const estado = (t) => { $("estado").textContent = t; };
function km(a, b) {
  const r = Math.PI / 180;
  const h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
function armarMapa() {
  if (!window.L) {
    $("sinMapa").value = "1";
    caja.className = "sin";
    caja.textContent = "No se pudo cargar el mapa. Podés usar tu ubicación actual o pedir solo con la dirección escrita.";
    return;
  }
  if (!mapa) {
    mapa = L.map(caja, { scrollWheelZoom: false }).setView(punto || [suc.lat, suc.lng], punto ? 17 : 14);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(mapa);
    mapa.on("click", (e) => marcar(e.latlng, "Listo, punto marcado. Arrastrá el pin si querés ajustarlo.", false));
    if (punto) ponerPin();
  }
  mapa.invalidateSize();
}
function ponerPin() {
  if (!mapa) return;
  if (pin) { pin.setLatLng(punto); return; }
  const icon = L.divIcon({ className: "pin", iconSize: [40, 50], iconAnchor: [20, 48],
    html: '<svg width="40" height="50" viewBox="0 0 40 50"><path d="M20 49C8 34 2 28 2 19a18 18 0 0 1 36 0c0 9-6 15-18 30Z" fill="#c4161c" stroke="#fff" stroke-width="2.5"/><circle cx="20" cy="19" r="7" fill="#fff"/></svg>' });
  pin = L.marker(punto, { icon, draggable: true, title: "Punto de entrega" }).addTo(mapa);
  pin.on("dragend", () => marcar(pin.getLatLng(), "Listo, punto ajustado.", false));
}
function marcar(p, texto, centrar = true) {
  punto = { lat: p.lat, lng: p.lng };
  $("lat").value = p.lat.toFixed(7);
  $("lng").value = p.lng.toFixed(7);
  ponerPin();
  if (centrar && mapa) mapa.setView(punto, 17);
  const d = km(punto, suc);
  $("e-mapa").textContent = suc.radio && d > suc.radio
    ? `Ese punto está a ${Number(d.toFixed(1)).toLocaleString("es-AR")} km y ${suc.nombre} llega hasta ${suc.radio.toLocaleString("es-AR")} km. Probá otra sucursal o retirá en el local.` : "";
  estado(texto);
}

$("btnGps").addEventListener("click", () => {
  if (!navigator.geolocation) return estado("Este navegador no permite usar la ubicación. Tocá el mapa donde está tu casa.");
  const b = $("btnGps"), n = ++busqueda;
  b.disabled = true;
  estado("Buscando tu ubicación…");
  navigator.geolocation.getCurrentPosition(({ coords: c }) => {
    b.disabled = false;
    if (n === busqueda) marcar({ lat: c.latitude, lng: c.longitude }, `Ubicación encontrada, con unos ${Math.round(c.accuracy).toLocaleString("es-AR")} m de margen. Arrastrá el pin si no cayó justo en tu puerta.`);
  }, (e) => {
    b.disabled = false;
    if (n === busqueda) estado(e.code === 1 ? "No diste permiso para usar tu ubicación. Tocá el mapa donde está tu casa, o habilitá el permiso en el navegador." : "No pudimos encontrar tu ubicación. Tocá el mapa donde está tu casa.");
  }, { enableHighAccuracy: true, timeout: 12000 });
});

$("btnBuscar").addEventListener("click", async () => {
  const d = $("dir").value.trim();
  if (!d) { $("e-dir").textContent = "Escribí la calle y el número para buscarla."; $("dir").focus(); return; }
  const b = $("btnBuscar"), n = ++busqueda;
  b.disabled = true;
  estado("Buscando la dirección…");
  try {
    // La ciudad de la sucursal va siempre: el cliente suele escribir solo el barrio
    const buscar = async (q) => {
      const r = await fetch("https://nominatim.openstreetmap.org/search?" + new URLSearchParams({ format: "json", limit: 1, countrycodes: "ar", bounded: 1, q,
        viewbox: [suc.lng - 0.3, suc.lat + 0.3, suc.lng + 0.3, suc.lat - 0.3].join() }));
      if (!r.ok) throw new Error("búsqueda");
      return (await r.json())[0];
    };
    const x = await buscar(`${d}, ${suc.ciudad}`);
    if (n !== busqueda) return;
    if (x) marcar({ lat: Number(x.lat), lng: Number(x.lon) }, "Es aproximado: revisá que el pin esté en tu puerta. Si no, arrastralo.");
    else estado("No encontramos esa dirección. Tocá el mapa donde está tu casa.");
  } catch {
    if (n === busqueda) estado("No se pudo buscar ahora. Tocá el mapa donde está tu casa.");
  } finally { b.disabled = false; }
});

$("form").addEventListener("input", (e) => {
  const er = $(`e-${e.target.id}`);
  if (er) { er.textContent = ""; e.target.removeAttribute("aria-invalid"); }
});
$("form").addEventListener("submit", () => { $("enviar").disabled = true; });
addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });

aplicarModo();
// Si el servidor devolvió errores, ir al primero
const malo = [...document.querySelectorAll(".err")].find((x) => x.textContent && x.offsetParent);
if (malo) {
  const campo = document.querySelector(`[aria-describedby="${malo.id}"]`);
  (campo || caja).scrollIntoView({ block: "center" });
  campo?.focus({ preventScroll: true });
}
