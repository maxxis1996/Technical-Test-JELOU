// src/routes/customers.routes.js
const express = require("express");
const controller = require("../controllers/customers.controller");
const validate = require("../middlewares/validate.middleware");
const { requireServiceToken } = require("../middlewares/auth.middleware");
const { requireJwt } = require('../middlewares/jwt.middleware');
const {
  createCustomerSchema,
  updateCustomerSchema,
  customerIdParamSchema,
  searchCustomersQuerySchema
} = require("../schemas/customers.schema");

const router = express.Router();

router.post(
  "/customers",
  requireJwt,
  validate(createCustomerSchema, "body"),
  controller.createCustomer
);

router.get(
  "/customers",
  requireJwt,
  validate(searchCustomersQuerySchema, "query"),
  controller.searchCustomers
);

router.get(
  "/customers/:id",
  requireJwt,
  validate(customerIdParamSchema, "params"),
  controller.getCustomerById
);

router.put(
  "/customers/:id",
  requireJwt,
  validate(customerIdParamSchema, "params"),
  validate(updateCustomerSchema, "body"),
  controller.updateCustomer
);

router.delete(
  "/customers/:id",
  requireJwt,
  validate(customerIdParamSchema, "params"),
  controller.deleteCustomer
);

router.get(
  "/internal/customers/:id",
  requireServiceToken,
  validate(customerIdParamSchema, "params"),
  controller.getInternalCustomerById
);

module.exports = router;