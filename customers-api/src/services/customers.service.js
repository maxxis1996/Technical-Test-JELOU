// src/services/customers.service.js
const repository = require("../repositories/customers.repository");

async function createCustomer(data) {
  const existingCustomer = await repository.findCustomerByEmail(data.email);

  if (existingCustomer) {
    const error = new Error("Customer email already exists");
    error.statusCode = 409;
    throw error;
  }

  const customerId = await repository.createCustomer(data);
  return repository.findCustomerById(customerId);
}

async function getCustomerById(id) {
  const customer = await repository.findCustomerById(id);

  if (!customer) {
    const error = new Error("Customer not found");
    error.statusCode = 404;
    throw error;
  }

  return customer;
}

async function updateCustomer(id, data) {
  const existingCustomer = await repository.findCustomerById(id);

  if (!existingCustomer) {
    const error = new Error("Customer not found");
    error.statusCode = 404;
    throw error;
  }

  if (data.email && data.email !== existingCustomer.email) {
    const emailOwner = await repository.findCustomerByEmail(data.email);

    if (emailOwner && emailOwner.id !== Number(id)) {
      const error = new Error("Customer email already exists");
      error.statusCode = 409;
      throw error;
    }
  }

  await repository.updateCustomer(id, data);
  return repository.findCustomerById(id);
}

async function deleteCustomer(id) {
  const existingCustomer = await repository.findCustomerById(id);

  if (!existingCustomer) {
    const error = new Error("Customer not found");
    error.statusCode = 404;
    throw error;
  }

  await repository.softDeleteCustomer(id);

  return { id: Number(id), deleted: true };
}

async function searchCustomers(query) {
  const rows = await repository.searchCustomers(query);

  const nextCursor = rows.length > 0 ? rows[rows.length - 1].id : null;

  return {
    items: rows,
    next_cursor: rows.length === (query.limit || 10) ? nextCursor : null
  };
}

module.exports = {
  createCustomer,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  searchCustomers
};