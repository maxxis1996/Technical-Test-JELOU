const db = require("../db/mysql");

async function createOrder(connection, { customerId, totalCents }) {
  const [result] = await connection.execute(
    `
      INSERT INTO orders (customer_id, status, total_cents)
      VALUES (?, 'CREATED', ?)
    `,
    [customerId, totalCents]
  );

  return result.insertId;
}

async function createOrderItem(connection, orderItem) {
  await connection.execute(
    `
      INSERT INTO order_items (
        order_id,
        product_id,
        qty,
        unit_price_cents,
        subtotal_cents
      )
      VALUES (?, ?, ?, ?, ?)
    `,
    [
      orderItem.order_id,
      orderItem.product_id,
      orderItem.qty,
      orderItem.unit_price_cents,
      orderItem.subtotal_cents
    ]
  );
}

async function findOrderById(orderId) {
  const [orders] = await db.execute(
    `
      SELECT id, customer_id, status, total_cents, created_at, confirmed_at, canceled_at
      FROM orders
      WHERE id = ?
      LIMIT 1
    `,
    [orderId]
  );

  if (!orders.length) {
    return null;
  }

  const order = orders[0];

  const [items] = await db.execute(
    `
      SELECT
        oi.id,
        oi.product_id,
        oi.qty,
        oi.unit_price_cents,
        oi.subtotal_cents
      FROM order_items oi
      WHERE oi.order_id = ?
      ORDER BY oi.id ASC
    `,
    [orderId]
  );

  return {
    ...order,
    items
  };
}

async function findOrderByIdForUpdate(connection, orderId) {
  const [rows] = await connection.execute(
    `
      SELECT id, customer_id, status, total_cents, created_at, confirmed_at, canceled_at
      FROM orders
      WHERE id = ?
      LIMIT 1
      FOR UPDATE
    `,
    [orderId]
  );

  return rows[0] || null;
}

async function findOrderItemsByOrderId(connection, orderId) {
  const [rows] = await connection.execute(
    `
      SELECT
        id,
        order_id,
        product_id,
        qty,
        unit_price_cents,
        subtotal_cents
      FROM order_items
      WHERE order_id = ?
      ORDER BY id ASC
    `,
    [orderId]
  );

  return rows;
}

async function confirmOrder(connection, orderId) {
  await connection.execute(
    `
      UPDATE orders
      SET
        status = 'CONFIRMED',
        confirmed_at = NOW()
      WHERE id = ?
    `,
    [orderId]
  );
}

async function cancelOrder(connection, orderId) {
  await connection.execute(
    `
      UPDATE orders
      SET
        status = 'CANCELED',
        canceled_at = NOW()
      WHERE id = ?
    `,
    [orderId]
  );
}

async function searchOrders({ status, from, to, cursor, limit = 10 }) {
  const conditions = [];
  const values = [];

  if (status) {
    conditions.push("status = ?");
    values.push(status);
  }

  if (from) {
    conditions.push("created_at >= ?");
    values.push(from);
  }

  if (to) {
    conditions.push("created_at <= ?");
    values.push(to);
  }

  if (cursor) {
    conditions.push("id > ?");
    values.push(cursor);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  values.push(limit);

  const [rows] = await db.execute(
    `
      SELECT id, customer_id, status, total_cents, created_at, confirmed_at, canceled_at
      FROM orders
      ${whereClause}
      ORDER BY id ASC
      LIMIT ?
    `,
    values
  );

  return rows;
}

module.exports = {
  createOrder,
  createOrderItem,
  findOrderById,
  findOrderByIdForUpdate,
  findOrderItemsByOrderId,
  confirmOrder,
  cancelOrder,
  searchOrders
};