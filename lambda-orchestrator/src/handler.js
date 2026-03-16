const axios = require("axios");
const env = require("./config/env");

function buildResponse(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  };
}

module.exports.createAndConfirmOrder = async (event) => {
  try {
    console.log("STEP 1 - Event recibido:", JSON.stringify(event));

    const payload =
      typeof event.body === "string"
        ? JSON.parse(event.body)
        : (event.body || {});

    console.log("STEP 2 - Payload parseado:", JSON.stringify(payload));

    const {
      customer_id,
      items,
      idempotency_key,
      correlation_id
    } = payload;

    if (!customer_id || !Array.isArray(items) || items.length === 0 || !idempotency_key) {
      console.log("STEP 3 - Validación fallida");
      return buildResponse(400, {
        success: false,
        message: "customer_id, items and idempotency_key are required "
      });
    }

    console.log("STEP 3 - Validación OK", {
      customer_id,
      itemsCount: items.length,
      idempotency_key
    });

    const customersApiBase = process.env.CUSTOMERS_API_BASE;
    const ordersApiBase = process.env.ORDERS_API_BASE;
    const serviceToken = process.env.SERVICE_TOKEN;

    console.log("STEP 4 - Variables de entorno:", {
      customersApiBase,
      ordersApiBase,
      hasServiceToken: !!serviceToken
    });

    if (!customersApiBase || !ordersApiBase || !serviceToken) {
      console.error("STEP 4 ERROR - Variables de entorno faltantes");
      return buildResponse(500, {
        success: false,
        message: "Missing environment variables"
      });
    }

    const internalHeaders = {
      Authorization: `Bearer ${serviceToken}`,
      "Content-Type": "application/json"
    };

    console.log("STEP 5 - Llamando customers API", {
      url: `${customersApiBase}/internal/customers/${customer_id}`
    });

    const customerResponse = await axios.get(
      `${customersApiBase}/internal/customers/${customer_id}`,
      {
        headers: {
          Authorization: `Bearer ${serviceToken}`
        },
        timeout: 5000
      }
    );

    console.log("STEP 6 - Customers API respondió:", JSON.stringify(customerResponse.data));

    const customer = customerResponse.data?.data;

    console.log("STEP 7 - Creando orden", {
      url: `${ordersApiBase}/internal/orders`,
      payload: {
        customer_id,
        items
      }
    });

    const createOrderResponse = await axios.post(
      `${ordersApiBase}/internal/orders`,
      {
        customer_id,
        items
      },
      {
        headers: internalHeaders,
        timeout: 8000
      }
    );

    console.log("STEP 8 - Orden creada:", JSON.stringify(createOrderResponse.data));

    const createdOrder = createOrderResponse.data?.data;

    console.log("STEP 9 - Confirmando orden", {
      orderId: createdOrder?.id,
      idempotency_key
    });

    const confirmOrderResponse = await axios.post(
      `${ordersApiBase}/internal/orders/${createdOrder.id}/confirm`,
      {},
      {
        headers: {
          ...internalHeaders,
          "X-Idempotency-Key": idempotency_key
        },
        timeout: 8000
      }
    );

    console.log("STEP 10 - Orden confirmada:", JSON.stringify(confirmOrderResponse.data));

    const confirmedOrder = confirmOrderResponse.data?.data;

    console.log("STEP 11 - Flujo completado correctamente");

    return buildResponse(201, {
      success: true,
      correlationId: correlation_id || null,
      data: {
        customer,
        order: confirmedOrder
      }
    });

  } catch (error) {

    console.error("ORCHESTRATOR ERROR DETAIL", {
      message: error.message,
      code: error.code,
      status: error.response?.status,
      data: error.response?.data,
      url: error.config?.url
    });

    return buildResponse(error.response?.status || 500, {
      success: false,
      message:
        error.response?.data?.message ||
        error.message ||
        "Unexpected orchestrator error",
      details: error.response?.data || null,
      url: error.config?.url || null
    });
  }
};