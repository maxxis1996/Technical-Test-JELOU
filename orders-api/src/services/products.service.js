const repository = require("../repositories/products.repository");

async function createProduct(data) {
  const existingProduct = await repository.findProductBySku(data.sku);

  if (existingProduct) {
    const error = new Error("Product sku already exists");
    error.statusCode = 409;
    throw error;
  }

  const productId = await repository.createProduct(data);
  return repository.findProductById(productId);
}

async function getProductById(id) {
  const product = await repository.findProductById(id);

  if (!product) {
    const error = new Error("Product not found");
    error.statusCode = 404;
    throw error;
  }

  return product;
}

async function updateProduct(id, data) {
  const existingProduct = await repository.findProductById(id);

  if (!existingProduct) {
    const error = new Error("Product not found");
    error.statusCode = 404;
    throw error;
  }

  await repository.updateProduct(id, data);
  return repository.findProductById(id);
}

async function searchProducts(query) {
  const rows = await repository.searchProducts(query);

  const nextCursor = rows.length > 0 ? rows[rows.length - 1].id : null;

  return {
    items: rows,
    next_cursor: rows.length === (query.limit || 10) ? nextCursor : null
  };
}

module.exports = {
  createProduct,
  getProductById,
  updateProduct,
  searchProducts
};