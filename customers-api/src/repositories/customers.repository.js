// src/repositories/customers.repository.js
const db = require("../db/mysql");

async function createCustomer({ name, email, phone }) {
  const [result] = await db.execute(
    `
      INSERT INTO customers (name, email, phone)
      VALUES (?, ?, ?)
    `,
    [name, email, phone]
  );

  return result.insertId;
}

async function findCustomerById(id) {
  const [rows] = await db.execute(
    `
      SELECT id, name, email, phone, created_at
      FROM customers
      WHERE id = ? AND is_deleted = 0
      LIMIT 1
    `,
    [id]
  );

  return rows[0] || null;
}

async function findCustomerByEmail(email) {
  const [rows] = await db.execute(
    `
      SELECT id, name, email, phone, created_at
      FROM customers
      WHERE email = ? AND is_deleted = 0
      LIMIT 1
    `,
    [email]
  );

  return rows[0] || null;
}

async function updateCustomer(id, { name, email, phone }) {
  const fields = [];
  const values = [];

  if (name !== undefined) {
    fields.push("name = ?");
    values.push(name);
  }

  if (email !== undefined) {
    fields.push("email = ?");
    values.push(email);
  }

  if (phone !== undefined) {
    fields.push("phone = ?");
    values.push(phone);
  }

  values.push(id);

  await db.execute(
    `
      UPDATE customers
      SET ${fields.join(", ")}
      WHERE id = ? AND is_deleted = 0
    `,
    values
  );
}

async function softDeleteCustomer(id) {
  await db.execute(
    `
      UPDATE customers
      SET is_deleted = 1
      WHERE id = ? AND is_deleted = 0
    `,
    [id]
  );
}

async function searchCustomers({ search = "", cursor, limit = 10 }) {
  const conditions = ["is_deleted = 0"];
  const values = [];

  if (search) {
    conditions.push("(name LIKE ? OR email LIKE ? OR phone LIKE ?)");
    values.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  if (cursor) {
    conditions.push("id > ?");
    values.push(cursor);
  }

  values.push(limit);

  const [rows] = await db.execute(
    `
      SELECT id, name, email, phone, created_at
      FROM customers
      WHERE ${conditions.join(" AND ")}
      ORDER BY id ASC
      LIMIT ?
    `,
    values
  );

  return rows;
}

module.exports = {
  createCustomer,
  findCustomerById,
  findCustomerByEmail,
  updateCustomer,
  softDeleteCustomer,
  searchCustomers
};