// src/schemas/customers.schema.js
const { z } = require("zod");

const createCustomerSchema = z.object({
  name: z.string().trim().min(1, "name is required").max(150),
  email: z.string().trim().email("invalid email").transform((value) => value.toLowerCase()),
  phone: z.string().trim().min(1, "phone is required").max(30)
});

const updateCustomerSchema = z.object({
  name: z.string().trim().min(1).max(150).optional(),
  email: z.string().trim().email("invalid email").transform((value) => value.toLowerCase()).optional(),
  phone: z.string().trim().min(1).max(30).optional()
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field is required" }
);

const customerIdParamSchema = z.object({
  id: z.coerce.number().int().positive("id must be a positive number")
});

const searchCustomersQuerySchema = z.object({
  search: z.string().trim().optional(),
  cursor: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().min(1).max(50).optional()
});

module.exports = {
  createCustomerSchema,
  updateCustomerSchema,
  customerIdParamSchema,
  searchCustomersQuerySchema
};