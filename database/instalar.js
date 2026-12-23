// Crea las tablas y columnas que falten y carga el catálogo solo si la base está vacía. No borra nada.
require("dotenv").config({ quiet: true });
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const { SUCURSALES, CATEGORIAS, PRODUCTOS } = require("./datos-iniciales");

// Columnas agregadas después de la primera versión, para bases que ya estaban instaladas
const COLUMNAS = [
  ["productos", "por_monto", "TINYINT(1) NOT NULL DEFAULT 0 AFTER unidad",
    "UPDATE productos p JOIN categorias c ON c.id = p.categoria_id SET p.por_monto = 1 WHERE p.unidad = 'kg' OR c.slug = 'milanesas'"],
  ["pedido_items", "monto", "INT UNSIGNED NULL AFTER cantidad"],
];

(async () => {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
  const con = await mysql.createConnection({
    host: DB_HOST, port: Number(DB_PORT) || 3306, user: DB_USER, password: DB_PASSWORD,
    database: DB_NAME, multipleStatements: true, charset: "utf8mb4",
  });
  try {
    await con.query(fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8"));
    for (const [tabla, columna, tipo, despues] of COLUMNAS) {
      const [hay] = await con.query("SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?", [tabla, columna]);
      if (hay.length) continue;
      await con.query(`ALTER TABLE ${tabla} ADD COLUMN ${columna} ${tipo}`);
      if (despues) await con.query(despues);
      console.log(`Columna agregada: ${tabla}.${columna}`);
    }
    const [[{ total }]] = await con.query("SELECT COUNT(*) AS total FROM sucursales");
    if (total) return console.log("Tablas listas. Ya había datos: no se cargó el catálogo inicial.");

    await con.beginTransaction();
    const suc = {}, cat = {};
    for (const [i, c] of CATEGORIAS.entries()) {
      const [r] = await con.query("INSERT INTO categorias SET ?", { slug: c.id, nombre: c.nombre, orden: i });
      cat[c.id] = r.insertId;
    }
    for (const [i, s] of SUCURSALES.entries()) {
      const [r] = await con.query("INSERT INTO sucursales SET ?", {
        slug: s.id, nombre: s.nombre, direccion: s.direccion, ciudad: s.ciudad, vende: s.vende, horario: s.horario,
        whatsapp: s.whatsapp, lat: s.lat, lng: s.lng, radio_km: s.radioKm, envio: s.envio, orden: i,
      });
      suc[s.id] = r.insertId;
      for (const c of s.sinCategorias || []) {
        await con.query("INSERT INTO sucursal_categoria_excluida SET ?", { sucursal_id: r.insertId, categoria_id: cat[c] });
      }
    }
    for (const [i, p] of PRODUCTOS.entries()) {
      const [r] = await con.query("INSERT INTO productos SET ?", {
        categoria_id: cat[p.cat], nombre: p.nombre, detalle: p.detalle, precio: p.precio, unidad: p.por || "unidad",
        por_monto: p.por === "kg" || p.cat === "milanesas",
        pregunta: p.aclarar || null, dibujo: p.dibujo || null, foto: p.foto ? path.basename(p.foto) : null,
        foto_recortada: !!p.recortada, orden: i,
      });
      for (const s of p.sinStock || []) {
        await con.query("INSERT INTO producto_sin_stock SET ?", { producto_id: r.insertId, sucursal_id: suc[s] });
      }
    }
    await con.commit();
    console.log(`Listo: ${SUCURSALES.length} sucursales, ${CATEGORIAS.length} categorías y ${PRODUCTOS.length} productos.`);
  } finally {
    await con.end();
  }
})().catch((e) => { console.error("No se pudo instalar:", e.message); process.exit(1); });
