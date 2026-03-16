// src/controllers/customers.controller.js
const customersService = require("../services/customers.service");

async function createCustomer(req, res, next) {
  try {
    const customer = await customersService.createCustomer(req.body);

    return res.status(201).json({
      success: true,
      data: customer
    });
  } catch (error) {
    next(error);
  }
}

async function getCustomerById(req, res, next) {
  try {
    const customer = await customersService.getCustomerById(req.params.id);

    return res.status(200).json({
      success: true,
      data: customer
    });
  } catch (error) {
    next(error);
  }
}

async function updateCustomer(req, res, next) {
  try {
    const customer = await customersService.updateCustomer(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      data: customer
    });
  } catch (error) {
    next(error);
  }
}

async function deleteCustomer(req, res, next) {
  try {
    const result = await customersService.deleteCustomer(req.params.id);

    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
}

async function searchCustomers(req, res, next) {
  try {
    const result = await customersService.searchCustomers(req.query);

    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
}

async function getInternalCustomerById(req, res, next) {
  try {
    const customer = await customersService.getCustomerById(req.params.id);

    return res.status(200).json({
      success: true,
      data: customer
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createCustomer,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
  searchCustomers,
  getInternalCustomerById
};