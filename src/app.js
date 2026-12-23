require("dotenv").config({ quiet: true });
const path = require("path");
const express = require("express");
const session = require("express-session");
const methodOverride = require("method-override");
const SequelizeStore = require("connect-session-sequelize")(session.Store);
const { sequelize } = require("./model/database/models");
const { cabeceras, mismoOrigen } = require("./middlewares/seguridad");

const produccion = process.env.NODE_ENV === "production";
if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  console.error("Falta SESSION_SECRET en el .env (32 caracteres o más).");
  process.exit(1);
}

const app = express();
app.disable("x-powered-by");
if (produccion) app.set("trust proxy", 1); // detrás de nginx
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
Object.assign(app.locals, require("./helpers/formato"), {
  dibujos: require("./data/dibujos"),
  modoPrueba: process.env.MODO_PRUEBA !== "false",
  v: Date.now().toString(36), // evita que el navegador use CSS o JS viejos después de actualizar
});

app.use(cabeceras);
const estaticos = { maxAge: produccion ? "7d" : 0 };
app.use(express.static(path.join(__dirname, "../public"), estaticos));
app.use("/vendor/leaflet", express.static(path.join(__dirname, "../node_modules/leaflet/dist"), estaticos));

app.use(express.urlencoded({ extended: false, limit: "50kb" }));
app.use(express.json({ limit: "10kb" }));
app.use(methodOverride("_method"));
app.use(mismoOrigen);
app.use(session({
  name: "principe.sid",
  secret: process.env.SESSION_SECRET,
  store: new SequelizeStore({ db: sequelize, tableName: "sesiones", checkExpirationInterval: 60 * 60 * 1000 }),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", secure: produccion, maxAge: 7 * 24 * 60 * 60 * 1000 },
}));

app.use((req, res, next) => {
  res.locals.sucursal = null;
  res.locals.conMapa = false;
  res.locals.aviso = req.session.aviso || null;
  if (req.session.aviso && req.method === "GET") delete req.session.aviso;
  next();
});

app.use("/admin", (req, res, next) => { res.set("Cache-Control", "no-store"); next(); }, require("./routes/admin.Routes"));
app.use("/", require("./routes/index.Routes"));

app.use((req, res) => res.status(404).render("error", { titulo: "No encontrado", mensaje: "Esta página no existe." }));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const estado = err.code === "LIMIT_FILE_SIZE" ? 413 : err.status || 500;
  if (estado >= 500) console.error(err);
  const mensaje = estado === 413 ? "La foto pesa demasiado: el máximo es 5 MB." : estado < 500 ? err.message : "Algo salió mal. Probá de nuevo en un momento.";
  if (req.accepts(["html", "json"]) === "json") return res.status(estado).json({ ok: false, mensaje });
  res.status(estado).render("error", { titulo: "Hubo un problema", mensaje, sucursal: null, conMapa: false, aviso: null });
});

const puerto = Number(process.env.PORT) || 3000;
sequelize.authenticate()
  .then(() => app.listen(puerto, () => console.log(`El Príncipe en http://localhost:${puerto}`)))
  .catch((e) => { console.error("No se pudo conectar a MySQL:", e.message); process.exit(1); });
