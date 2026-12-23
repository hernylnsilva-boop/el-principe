const router = require("express").Router();
const tienda = require("../controllers/tiendaController");
const carrito = require("../controllers/carritoController");
const pedido = require("../controllers/pedidoController");
const conSucursal = require("../middlewares/conSucursal");
const { limitePedidos } = require("../middlewares/seguridad");
const pedidoValidator = require("../validations/pedidoValidator");

router.get("/", tienda.inicio);
router.post("/sucursal", tienda.elegirSucursal);
router.get("/productos", conSucursal, tienda.productos);
router.patch("/carrito/item/:id", conSucursal, carrito.cambiar);
router.get("/pedido", conSucursal, pedido.formulario);
router.post("/pedido", limitePedidos, conSucursal, pedidoValidator, pedido.confirmar);
router.get("/pedido/listo", pedido.listo);

module.exports = router;
