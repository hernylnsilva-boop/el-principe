const router = require("express").Router();
const auth = require("../controllers/authController");
const panel = require("../controllers/panelController");
const soloAdmin = require("../middlewares/soloAdmin");
const subirFoto = require("../middlewares/subirFoto");
const { limiteLogin } = require("../middlewares/seguridad");
const validar = require("../validations/panelValidator");

router.get("/login", auth.formulario);
router.post("/login", limiteLogin, auth.entrar);

router.use(soloAdmin);
router.post("/salir", auth.salir);
router.get("/", panel.pedidos);
router.patch("/pedidos/:id/estado", panel.cambiarEstado);
router.get("/productos", panel.productos);
router.get("/productos/nuevo", panel.nuevo);
router.post("/productos", subirFoto, validar.producto, panel.guardar);
router.get("/productos/:id/editar", panel.editar);
router.put("/productos/:id", subirFoto, validar.producto, panel.guardar);
router.patch("/productos/:id/precio", validar.precio, panel.cambiarPrecio);
router.delete("/productos/:id", panel.eliminar);
router.get("/sucursales", panel.sucursales);
router.put("/sucursales/:id", validar.sucursal, panel.guardarSucursal);

module.exports = router;
