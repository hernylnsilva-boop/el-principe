const crypto = require("crypto");
const multer = require("multer");
const { DIR_FOTOS } = require("../services/productoService");

const TIPOS = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

module.exports = multer({
  storage: multer.diskStorage({
    destination: DIR_FOTOS,
    filename: (req, file, cb) => cb(null, `producto-${crypto.randomUUID()}.${TIPOS[file.mimetype]}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => (TIPOS[file.mimetype]
    ? cb(null, true)
    : cb(Object.assign(new Error("La foto tiene que ser JPG, PNG o WebP."), { status: 400 }))),
}).single("foto");
