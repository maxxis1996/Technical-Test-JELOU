// src/middlewares/auth.middleware.js
const env = require("../config/env");

function requireServiceToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: "Authorization header is required"
    });
  }

  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || token !== env.serviceToken) {
    return res.status(401).json({
      success: false,
      message: "Invalid service token"
    });
  }

  next();
}

module.exports = {
  requireServiceToken
};