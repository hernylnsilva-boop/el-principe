require("dotenv").config({ quiet: true });

module.exports = {
  database: process.env.DB_NAME,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD || "",
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  dialect: "mysql",
  logging: false,
  timezone: "-03:00",
  dialectOptions: { charset: "utf8mb4" },
  define: { underscored: true, timestamps: false },
};
