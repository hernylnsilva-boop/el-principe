const sucursalService = require("../services/sucursalService");

// Pone req.sucursal; si el cliente todavía no eligió, lo manda al inicio
module.exports = async (req, res, next) => {
  req.sucursal = req.session.sucursalId ? await sucursalService.obtenerActiva(req.session.sucursalId) : null;
  if (!req.sucursal) {
    return req.accepts(["html", "json"]) === "json" ? res.status(409).json({ ok: false, mensaje: "Elegí una sucursal." }) : res.redirect("/");
  }
  res.locals.sucursal = req.sucursal;
  next();
};
