const { body } = require("express-validator");
const { PAGOS } = require("../data/opciones");

const envio = body("modo").equals("envio");
const texto = (campo, max) => body(campo).default("").isString().trim().isLength({ max }).withMessage("El texto es demasiado largo.");

module.exports = [
  body("modo").isIn(["envio", "retiro"]).withMessage("Elegí envío o retiro."),
  texto("nombre", 100).notEmpty().withMessage("Decinos a nombre de quién va."),
  texto("tel", 40).custom((v) => v.replace(/\D/g, "").length >= 8).withMessage("Escribí un teléfono con código de área."),
  texto("dir", 200).if(envio).notEmpty().withMessage("Escribí la calle y el número."),
  texto("loc", 100), texto("piso", 60), texto("ref", 200), texto("notas", 500),
  body("pago").isIn(PAGOS).withMessage("Elegí cómo pagás."),
  body("lat").optional({ values: "falsy" }).isFloat({ min: -90, max: 90 }).withMessage("El punto del mapa no es válido."),
  body("lng").optional({ values: "falsy" }).isFloat({ min: -180, max: 180 }).withMessage("El punto del mapa no es válido."),
];
