// MySQL devuelve los DECIMAL como texto: esto los pasa a número
module.exports = (campo) => function () {
  const v = this.getDataValue(campo);
  return v == null ? null : Number(v);
};
