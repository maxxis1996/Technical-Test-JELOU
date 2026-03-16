const express = require("express");
const controller = require("../controllers/orders.controller");
const validate = require("../middlewares/validate.middleware");
const { requireJwt } = require('../middlewares/jwt.middleware');
const {
  createOrderSchema,
  orderIdParamSchema,
  searchOrdersQuerySchema
} = require("../schemas/orders.schema");

const router = express.Router();

router.post(
  "/orders",
  requireJwt,
  validate(createOrderSchema, "body"),
  controller.createOrder
);

router.get(
  "/orders",
  requireJwt,
  validate(searchOrdersQuerySchema, "query"),
  controller.searchOrders
);

router.get(
  "/orders/:id",
  requireJwt,
  validate(orderIdParamSchema, "params"),
  controller.getOrderById
);

router.post(
  "/orders/:id/confirm",
  requireJwt,
  validate(orderIdParamSchema, "params"),
  controller.confirmOrder
);

router.post(
  "/orders/:id/cancel",
  requireJwt,
  validate(orderIdParamSchema, "params"),
  controller.cancelOrder
);

module.exports = router;