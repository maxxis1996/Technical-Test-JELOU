require("dotenv").config();

function required(name, value) {
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

module.exports = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 3002),

  dbHost: required("DB_HOST", process.env.DB_HOST),
  dbPort: Number(process.env.DB_PORT || 3306),
  dbUser: required("DB_USER", process.env.DB_USER),
  dbPassword: required("DB_PASSWORD", process.env.DB_PASSWORD),
  dbName: required("DB_NAME", process.env.DB_NAME),
  jwtSecret: required("JWT_SECRET", process.env.JWT_SECRET),
  jwtExpiresIn: required("JWT_EXPIRES_IN", process.env.JWT_EXPIRES_IN),
  customersApiBaseUrl: required("CUSTOMERS_API_BASE", process.env.CUSTOMERS_API_BASE),
  serviceToken: required("SERVICE_TOKEN", process.env.SERVICE_TOKEN),
  authUsername: required("AUTH_USERNAME", process.env.AUTH_USERNAME),
  authPassword: required("AUTH_PASSWORD", process.env.AUTH_PASSWORD)
};