require("dotenv").config();

function required(name, value) {
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

module.exports = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 3000),

  customersApiBase: required(
    "CUSTOMERS_API_BASE",
    process.env.CUSTOMERS_API_BASE
  ),
  ordersApiBase: required(
    "ORDERS_API_BASE",
    process.env.ORDERS_API_BASE
  ),
  serviceToken: required("SERVICE_TOKEN", process.env.SERVICE_TOKEN)

};