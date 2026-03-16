const express = require("express");
const controller = require("../controllers/orders.controller");
const validate = require("../middlewares/validate.middleware");
const { requireServiceToken } = require("../middlewares/auth.middleware");
const {
  createOrderSchema,
  orderIdParamSchema
} = require("../schemas/orders.schema");

const router = express.Router();

router.post(
  "/internal/orders",
  requireServiceToken,
  validate(createOrderSchema, "body"),
  controller.createOrder
);

router.post(
  "/internal/orders/:id/confirm",
  requireServiceToken,
  validate(orderIdParamSchema, "params"),
  controller.confirmOrder
);

module.exports = router;