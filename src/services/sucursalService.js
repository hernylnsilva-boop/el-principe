const { Sucursal } = require("../model/database/models");

const listar = (todas = false) => Sucursal.findAll({ where: todas ? {} : { activa: true }, include: "excluidas", order: ["orden", "id"] });
const obtener = (id) => Sucursal.findByPk(id, { include: "excluidas" });
const obtenerActiva = (id) => Sucursal.findOne({ where: { id, activa: true }, include: "excluidas" });

module.exports = { listar, obtener, obtenerActiva };
