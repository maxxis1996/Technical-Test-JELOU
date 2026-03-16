const crypto = require("crypto");
const db = require("../db/mysql");
const ordersRepository = require("../repositories/orders.repository");
const productsRepository = require("../repositories/products.repository");
const idempotencyRepository = require("../repositories/idempotency.repository");
const customersClient = require("../clients/customers.client");

async function createOrder(payload) {
  console.log("ORDERS - SERVICE - getInternalCustomerById", JSON.stringify(payload)); 
  const customer = await customersClient.getInternalCustomerById(payload.customer_id);
  console.log("ORDERS - SERVICE - getInternalCustomerById before", JSON.stringify(customer)); 

  if (!customer) {
    const error = new Error("Customer not found");
    error.statusCode = 404;
    throw error;
  }

  const aggregatedItemsMap = new Map();
  console.log("ORDERS - after - for", JSON.stringify(payload.items)); 
  
  for (const item of payload.items) {
    const existing = aggregatedItemsMap.get(item.product_id);

    if (existing) {
      existing.qty += item.qty;
    } else {
      aggregatedItemsMap.set(item.product_id, {
        product_id: item.product_id,
        qty: item.qty
      });
    }
  }

  const normalizedItems = Array.from(aggregatedItemsMap.values());
  const productIds = normalizedItems.map((item) => item.product_id);
  console.log("ORDERS - after - getConnection", db); 

  const connection = await db.getConnection();
  console.log("ORDERS - after - beginTransaction", connection); 
  try {
    await connection.beginTransaction();
    
    console.log("ORDERS - SERVICE - findProductsByIdsForUpdate", JSON.stringify(productIds)); 
    const products = await productsRepository.findProductsByIdsForUpdate(connection, productIds);
    console.log("ORDERS - SERVICE - findProductsByIdsForUpdate before", JSON.stringify(products)); 
    if (products.length !== productIds.length) {
      const error = new Error("One or more products do not exist");
      error.statusCode = 404;
      throw error;
    }

    const productMap = new Map(products.map((product) => [product.id, product]));

    const calculatedItems = normalizedItems.map((item) => {
      const product = productMap.get(item.product_id);

      if (!product) {
        const error = new Error(`Product ${item.product_id} not found`);
        error.statusCode = 404;
        throw error;
      }

      if (product.stock < item.qty) {
        const error = new Error(`Insufficient stock for product ${product.id}`);
        error.statusCode = 409;
        throw error;
      }

      const unitPrice = product.price_cents;
      const subtotal = unitPrice * item.qty;

      return {
        product_id: product.id,
        qty: item.qty,
        unit_price_cents: unitPrice,
        subtotal_cents: subtotal
      };
    });

    const totalCents = calculatedItems.reduce((sum, item) => sum + item.subtotal_cents, 0);
    console.log("ORDERS - SERVICE - createOrder", JSON.stringify(totalCents)); 
    const orderId = await ordersRepository.createOrder(connection, {
      customerId: payload.customer_id,
      totalCents
    });
    
    console.log("ORDERS - SERVICE - createOrder before", JSON.stringify(orderId)); 
    for (const item of calculatedItems) {
      await ordersRepository.createOrderItem(connection, {
        order_id: orderId,
        product_id: item.product_id,
        qty: item.qty,
        unit_price_cents: item.unit_price_cents,
        subtotal_cents: item.subtotal_cents
      });

      await productsRepository.decreaseStock(connection, item.product_id, item.qty);
    }

    await connection.commit();
    console.log("ORDERS - SERVICE ", JSON.stringify(orderId)); 
    return await ordersRepository.findOrderById(orderId);
  } catch (error) {
    console.log("createOrder - error detail", {
      message: error.message,
      code: error.code,
      status: error.response?.status,
      data: error.response?.data,
      url: error.config?.url
    });
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function getOrderById(orderId) {
  const order = await ordersRepository.findOrderById(orderId);

  if (!order) {
    const error = new Error("Order not found");
    error.statusCode = 404;
    throw error;
  }

  return order;
}

async function searchOrders(query) {
  const rows = await ordersRepository.searchOrders(query);

  const nextCursor = rows.length > 0 ? rows[rows.length - 1].id : null;

  return {
    items: rows,
    next_cursor: rows.length === (query.limit || 10) ? nextCursor : null
  };
}

async function confirmOrder(orderId, idempotencyKey) {
  if (!idempotencyKey) {
    const error = new Error("X-Idempotency-Key header is required");
    error.statusCode = 400;
    throw error;
  }

  const existingKey = await idempotencyRepository.findByKey(idempotencyKey);

  if (existingKey && existingKey.status === "COMPLETED") {
    return typeof existingKey.response_body === "string"
      ? JSON.parse(existingKey.response_body)
      : existingKey.response_body;
  }

  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    if (!existingKey) {
      const requestHash = crypto
        .createHash("sha256")
        .update(`${orderId}:${idempotencyKey}`)
        .digest("hex");

      await idempotencyRepository.createProcessingKey(connection, {
        idempotency_key: idempotencyKey,
        target_type: "ORDER_CONFIRM",
        target_id: orderId,
        request_hash: requestHash
      });
    }

    const order = await ordersRepository.findOrderByIdForUpdate(connection, orderId);

    if (!order) {
      const error = new Error("Order not found");
      error.statusCode = 404;
      throw error;
    }

    if (order.status === "CANCELED") {
      const error = new Error("Canceled orders cannot be confirmed");
      error.statusCode = 409;
      throw error;
    }

    if (order.status === "CONFIRMED") {
      const confirmedOrder = await ordersRepository.findOrderById(orderId);

      await idempotencyRepository.markCompleted(connection, {
        idempotency_key: idempotencyKey,
        target_id: orderId,
        response_body: confirmedOrder,
        http_status: 200
      });

      await connection.commit();
      return confirmedOrder;
    }

    await ordersRepository.confirmOrder(connection, orderId);

    const confirmedOrder = await ordersRepository.findOrderById(orderId);

    await idempotencyRepository.markCompleted(connection, {
      idempotency_key: idempotencyKey,
      target_id: orderId,
      response_body: confirmedOrder,
      http_status: 200
    });

    await connection.commit();

    return confirmedOrder;
  } catch (error) {
    await connection.rollback();

    try {
      const failConnection = await db.getConnection();
      try {
        await failConnection.beginTransaction();
        await idempotencyRepository.markFailed(failConnection, {
          idempotency_key: idempotencyKey,
          response_body: {
            success: false,
            message: error.message
          },
          http_status: error.statusCode || 500
        });
        await failConnection.commit();
      } catch (_innerError) {
        await failConnection.rollback();
      } finally {
        failConnection.release();
      }
    } catch (_outerError) {}

    throw error;
  } finally {
    connection.release();
  }
}

async function cancelOrder(orderId) {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const order = await ordersRepository.findOrderByIdForUpdate(connection, orderId);

    if (!order) {
      const error = new Error("Order not found");
      error.statusCode = 404;
      throw error;
    }

    if (order.status === "CANCELED") {
      const error = new Error("Order already canceled");
      error.statusCode = 409;
      throw error;
    }

    if (order.status === "CONFIRMED") {
      const createdAt = new Date(order.created_at).getTime();
      const now = Date.now();
      const diffMinutes = (now - createdAt) / 1000 / 60;

      if (diffMinutes > 10) {
        const error = new Error("Confirmed order can only be canceled within 10 minutes");
        error.statusCode = 409;
        throw error;
      }
    }

    const items = await ordersRepository.findOrderItemsByOrderId(connection, orderId);

    for (const item of items) {
      await productsRepository.increaseStock(connection, item.product_id, item.qty);
    }

    await ordersRepository.cancelOrder(connection, orderId);
    await connection.commit();

    return await ordersRepository.findOrderById(orderId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  createOrder,
  getOrderById,
  searchOrders,
  confirmOrder,
  cancelOrder
};