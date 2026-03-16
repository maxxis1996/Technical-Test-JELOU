const { z } = require("zod");

const createProductSchema = z.object({
  sku: z.string().trim().min(1, "sku is required").max(80),
  name: z.string().trim().min(1, "name is required").max(150),
  price_cents: z.coerce.number().int().min(0, "price_cents must be >= 0"),
  stock: z.coerce.number().int().min(0, "stock must be >= 0")
});

const updateProductSchema = z.object({
  price_cents: z.coerce.number().int().min(0).optional(),
  stock: z.coerce.number().int().min(0).optional(),
  name: z.string().trim().min(1).max(150).optional()
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field is required" }
);

const productIdParamSchema = z.object({
  id: z.coerce.number().int().positive("id must be a positive number")
});

const searchProductsQuerySchema = z.object({
  search: z.string().trim().optional(),
  cursor: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(50).optional()
});

module.exports = {
  createProductSchema,
  updateProductSchema,
  productIdParamSchema,
  searchProductsQuerySchema
};