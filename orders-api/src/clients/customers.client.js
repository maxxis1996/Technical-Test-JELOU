const axios = require("axios");
require("../config/env");

async function getInternalCustomerById(customerId) {
  const customersApiBase = process.env.CUSTOMERS_API_BASE;
  const serviceToken = process.env.SERVICE_TOKEN;

  console.log("CUSTOMERS CLIENT - variables", {
    customersApiBase,
    hasServiceToken: !!serviceToken,
    customerId
  });

  if (!customersApiBase || !serviceToken) {
    throw new Error("Missing CUSTOMERS_API_BASE or SERVICE_TOKEN");
  }

  const url = `${customersApiBase}/internal/customers/${customerId}`;

  console.log("CUSTOMERS CLIENT - calling url", url);

  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${serviceToken}`
      },
      timeout: 5000
    });

    console.log("CUSTOMERS CLIENT - success", JSON.stringify(response.data));
    return response.data?.data || null;
  } catch (error) {
    console.error("CUSTOMERS CLIENT - error detail", {
      message: error.message,
      code: error.code,
      status: error.response?.status,
      data: error.response?.data,
      url: error.config?.url
    });

    throw new Error("Failed to validate customer with Customers API");
  }
}

module.exports = {
  getInternalCustomerById
};