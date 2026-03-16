const express = require("express");
const healthRoutes = require("./routes/health.routes");
const productsRoutes = require("./routes/products.routes");
const ordersRoutes = require("./routes/orders.routes");
const authRoutes = require('./routes/auth.routes');
const internalOrdersRoutes = require("./routes/internal-orders.routes");
const errorMiddleware = require("./middlewares/error.middleware");

const app = express();

app.use(express.json());

app.use(healthRoutes);
app.use(productsRoutes);
app.use(authRoutes);
app.use(ordersRoutes);
app.use(internalOrdersRoutes);
app.use(errorMiddleware);

module.exports = app;