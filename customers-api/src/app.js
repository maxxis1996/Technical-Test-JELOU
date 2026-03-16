const express = require("express");
const healthRoutes = require("./routes/health.routes");
const customersRoutes = require("./routes/customers.routes");
const authRoutes = require('./routes/auth.routes');
const errorMiddleware = require("./middlewares/error.middleware");

const app = express();

app.use(express.json());

app.use(healthRoutes);
app.use(authRoutes);
app.use(customersRoutes);

app.use(errorMiddleware);

module.exports = app;