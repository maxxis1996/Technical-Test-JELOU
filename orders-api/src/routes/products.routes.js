const express = require("express");
const controller = require("../controllers/products.controller");
const validate = require("../middlewares/validate.middleware");
const { requireJwt } = require('../middlewares/jwt.middleware');
const {
  createProductSchema,
  updateProductSchema,
  productIdParamSchema,
  searchProductsQuerySchema
} = require("../schemas/products.schema");

const router = express.Router();

router.post(
  "/products",
  requireJwt,
  validate(createProductSchema, "body"),
  controller.createProduct
);

router.get(
  "/products",
  requireJwt,
  validate(searchProductsQuerySchema, "query"),
  controller.searchProducts
);

router.get(
  "/products/:id",
  requireJwt,
  validate(productIdParamSchema, "params"),
  controller.getProductById
);

router.patch(
  "/products/:id",
  requireJwt,
  validate(productIdParamSchema, "params"),
  validate(updateProductSchema, "body"),
  controller.updateProduct
);

module.exports = router;