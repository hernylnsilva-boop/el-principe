const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

const produccion = process.env.NODE_ENV === "production";

const cabeceras = [
  helmet({
    // OpenStreetMap necesita saber qué sitio pide el mapa
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
    strictTransportSecurity: produccion,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https://tile.openstreetmap.org"],
        connectSrc: ["'self'", "https://nominatim.openstreetmap.org"],
        upgradeInsecureRequests: produccion ? [] : null,
      },
    },
  }),
  (req, res, next) => { res.set("Permissions-Policy", "geolocation=(self), camera=(), microphone=()"); next(); },
];

// Contra CSRF: lo que modifica datos tiene que venir de esta misma página
function mismoOrigen(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  let host = null;
  try { host = new URL(req.get("Origin") || req.get("Referer")).host; } catch { /* sin origen válido */ }
  if (host === req.get("Host")) return next();
  next(Object.assign(new Error("Pedido rechazado: origen no válido."), { status: 403 }));
}

const limite = (limit, minutos, texto) => rateLimit({
  windowMs: minutos * 60000, limit, standardHeaders: "draft-8", legacyHeaders: false,
  handler: (req, res, next) => next(Object.assign(new Error(texto), { status: 429 })),
});

module.exports = {
  cabeceras,
  mismoOrigen,
  limiteLogin: limite(8, 15, "Demasiados intentos. Probá de nuevo en 15 minutos."),
  limitePedidos: limite(15, 10, "Hiciste muchos pedidos seguidos. Esperá unos minutos."),
};
