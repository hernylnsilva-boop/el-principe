const { body } = require("express-validator");

const opcional = { values: "falsy" };
const PRECIO = { min: 1, max: 99999999 };
const texto = (campo, max) => body(campo).default("").isString().trim().isLength({ max }).withMessage(`${campo}: máximo ${max} caracteres.`);

module.exports = {
  precio: [body("precio").optional(opcional).isInt(PRECIO).withMessage("El precio va en pesos, sin puntos ni comas.")],
  producto: [
    texto("nombre", 140).notEmpty().withMessage("Falta el nombre."),
    texto("detalle", 300), texto("pregunta", 160),
    body("categoriaId").isInt({ min: 1 }).withMessage("Elegí una categoría."),
    body("precio").optional(opcional).isInt(PRECIO).withMessage("El precio va en pesos, sin puntos ni comas."),
    body("unidad").isIn(["unidad", "kg"]).withMessage("Elegí cómo se vende."),
  ],
  sucursal: [
    texto("nombre", 80).notEmpty().withMessage("Falta el nombre."),
    texto("direccion", 160).notEmpty().withMessage("Falta la dirección."),
    texto("horario", 200), texto("vende", 120),
    body("whatsapp").customSanitizer((v) => String(v || "").replace(/\D/g, "")).isLength({ min: 10, max: 15 }).withMessage("Revisá el WhatsApp: 549 + área + número."),
    body("lat").isFloat({ min: -90, max: 90 }).withMessage("La latitud no es válida."),
    body("lng").isFloat({ min: -180, max: 180 }).withMessage("La longitud no es válida."),
    body("envio").optional({ values: "undefined" }).custom((v) => v === "" || /^\d{1,8}$/.test(v)).withMessage("El envío va en pesos, sin puntos ni comas."),
    body("radioKm").optional(opcional).isFloat({ min: 0.5, max: 999 }).withMessage("La distancia máxima no es válida."),
  ],
};
