const bcrypt = require("bcryptjs");
const { Usuario } = require("../model/database/models");

const HASH_FALSO = bcrypt.hashSync("sin-usuario", 12);

const formulario = (req, res) => (req.session.usuarioId ? res.redirect("/admin") : res.render("admin/login", { titulo: "Ingresar", error: null, email: "" }));

const entrar = async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const usuario = await Usuario.findOne({ where: { email } });
  // Compara siempre, exista o no el usuario, para no revelar qué emails están registrados
  const ok = await bcrypt.compare(String(req.body.clave || ""), usuario?.clave || HASH_FALSO);
  if (!usuario || !ok) return res.status(401).render("admin/login", { titulo: "Ingresar", error: "El email o la contraseña no son correctos.", email });
  await new Promise((si, no) => req.session.regenerate((e) => (e ? no(e) : si())));
  req.session.usuarioId = usuario.id;
  res.redirect("/admin");
};

const salir = (req, res, next) => req.session.destroy((e) => (e ? next(e) : res.redirect("/admin/login")));

module.exports = { formulario, entrar, salir };
