const ordersService = require("../services/orders.service");

async function createOrder(req, res, next) {
  try {
    const order = await ordersService.createOrder(req.body);
    console.log("ORDERS - success ", JSON.stringify(order));
    return res.status(201).json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
}

async function getOrderById(req, res, next) {
  try {
    const order = await ordersService.getOrderById(req.params.id);
   

    return res.status(200).json({
      success: true,
      data: order
    });
  } catch (error) {
    next(error);
  }
}

async function searchOrders(req, res, next) {
  try {
    const result = await ordersService.searchOrders(req.query);

    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
}

async function confirmOrder(req, res, next) {
  try {
    const idempotencyKey = req.headers["x-idempotency-key"];
    const result = await ordersService.confirmOrder(req.params.id, idempotencyKey);

    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
}

async function cancelOrder(req, res, next) {
  try {
    const result = await ordersService.cancelOrder(req.params.id);

    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createOrder,
  getOrderById,
  searchOrders,
  confirmOrder,
  cancelOrder
};