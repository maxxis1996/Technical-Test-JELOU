const productsService = require("../services/products.service");

async function createProduct(req, res, next) {
  try {
    const product = await productsService.createProduct(req.body);

    return res.status(201).json({
      success: true,
      data: product
    });
  } catch (error) {
    next(error);
  }
}

async function getProductById(req, res, next) {
  try {
    const product = await productsService.getProductById(req.params.id);

    return res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    next(error);
  }
}

async function updateProduct(req, res, next) {
  try {
    const product = await productsService.updateProduct(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    next(error);
  }
}

async function searchProducts(req, res, next) {
  try {
    const result = await productsService.searchProducts(req.query);

    return res.status(200).json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createProduct,
  getProductById,
  updateProduct,
  searchProducts
};