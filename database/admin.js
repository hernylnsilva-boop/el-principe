// Crea un administrador o le cambia la contraseña: npm run admin
require("dotenv").config({ quiet: true });
const readline = require("readline/promises");
const bcrypt = require("bcryptjs");
const { Usuario, sequelize } = require("../src/model/database/models");

(async () => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const email = (process.env.ADMIN_EMAIL || (await rl.question("Email: "))).trim().toLowerCase();
  const clave = process.env.ADMIN_CLAVE || (await rl.question("Contraseña (10 caracteres o más): "));
  rl.close();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error("El email no es válido.");
  if (clave.length < 10) throw new Error("La contraseña tiene que tener 10 caracteres o más.");
  const hash = await bcrypt.hash(clave, 12);
  const [u, nuevo] = await Usuario.findOrCreate({ where: { email }, defaults: { clave: hash } });
  if (!nuevo) await u.update({ clave: hash });
  console.log(nuevo ? "Administrador creado." : "Contraseña actualizada.");
})().catch((e) => { console.error(e.message); process.exitCode = 1; }).finally(() => sequelize.close());
