// src/repositories/products.repository.js
const db = require("../db/mysql");

async function createProduct({ sku, name, price_cents, stock }) {
  const [result] = await db.execute(
    `
      INSERT INTO products (sku, name, price_cents, stock)
      VALUES (?, ?, ?, ?)
    `,
    [sku, name, price_cents, stock]
  );

  return result.insertId;
}

async function findProductById(id) {
  const [rows] = await db.execute(
    `
      SELECT id, sku, name, price_cents, stock, created_at
      FROM products
      WHERE id = ? AND is_active = 1
      LIMIT 1
    `,
    [id]
  );

  return rows[0] || null;
}

async function findProductBySku(sku) {
  const [rows] = await db.execute(
    `
      SELECT id, sku, name, price_cents, stock, created_at
      FROM products
      WHERE sku = ?
      LIMIT 1
    `,
    [sku]
  );

  return rows[0] || null;
}

async function updateProduct(id, data) {
  const fields = [];
  const values = [];

  if (data.name !== undefined) {
    fields.push("name = ?");
    values.push(data.name);
  }

  if (data.price_cents !== undefined) {
    fields.push("price_cents = ?");
    values.push(data.price_cents);
  }

  if (data.stock !== undefined) {
    fields.push("stock = ?");
    values.push(data.stock);
  }

  values.push(id);

  await db.execute(
    `
      UPDATE products
      SET ${fields.join(", ")}
      WHERE id = ? AND is_active = 1
    `,
    values
  );
}

async function searchProducts({ search = "", cursor, limit = 10 }) {
  const conditions = ["is_active = 1"];
  const values = [];

  if (search) {
    conditions.push("(sku LIKE ? OR name LIKE ?)");
    values.push(`%${search}%`, `%${search}%`);
  }

  if (cursor) {
    conditions.push("id > ?");
    values.push(cursor);
  }

  values.push(limit);

  const [rows] = await db.execute(
    `
      SELECT id, sku, name, price_cents, stock, created_at
      FROM products
      WHERE ${conditions.join(" AND ")}
      ORDER BY id ASC
      LIMIT ?
    `,
    values
  );

  return rows;
}

async function findProductsByIdsForUpdate(connection, productIds) {
  if (!productIds.length) {
    return [];
  }

  const placeholders = productIds.map(() => "?").join(",");

  const [rows] = await connection.execute(
    `
      SELECT id, sku, name, price_cents, stock
      FROM products
      WHERE id IN (${placeholders}) AND is_active = 1
      FOR UPDATE
    `,
    productIds
  );

  return rows;
}

async function decreaseStock(connection, productId, qty) {
  await connection.execute(
    `
      UPDATE products
      SET stock = stock - ?
      WHERE id = ?
    `,
    [qty, productId]
  );
}

async function increaseStock(connection, productId, qty) {
  await connection.execute(
    `
      UPDATE products
      SET stock = stock + ?
      WHERE id = ?
    `,
    [qty, productId]
  );
}

module.exports = {
  createProduct,
  findProductById,
  findProductBySku,
  updateProduct,
  searchProducts,
  findProductsByIdsForUpdate,
  decreaseStock,
  increaseStock
};