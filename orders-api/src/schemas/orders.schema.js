const { z } = require("zod");

const createOrderSchema = z.object({
  customer_id: z.coerce.number().int().positive("customer_id must be a positive number"),
  items: z.array(
    z.object({
      product_id: z.coerce.number().int().positive("product_id must be a positive number"),
      qty: z.coerce.number().int().positive("qty must be greater than 0")
    })
  ).min(1, "items must contain at least one item")
});

const orderIdParamSchema = z.object({
  id: z.coerce.number().int().positive("id must be a positive number")
});

const searchOrdersQuerySchema = z.object({
  status: z.enum(["CREATED", "CONFIRMED", "CANCELED"]).optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  cursor: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(50).optional()
});

module.exports = {
  createOrderSchema,
  orderIdParamSchema,
  searchOrdersQuerySchema
};