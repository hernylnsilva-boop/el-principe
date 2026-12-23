module.exports = (req, res, next) => (req.session.usuarioId ? next() : res.redirect("/admin/login"));
