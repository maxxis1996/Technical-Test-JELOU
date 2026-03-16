const express = require("express");
const db = require("../db/mysql");

const router = express.Router();

router.get("/health", async (_req, res) => {
  try {
    const connection = await db.getConnection();
    await connection.ping();
    connection.release();

    return res.status(200).json({
      success: true,
      service: "customers-api",
      database: "ok"
    });
  } catch (error) {
    console.error("Health DB error:", {
      message: error.message,
      code: error.code
    });

    return res.status(500).json({
      success: false,
      service: "customers-api",
      database: "error",
      message: error.code || error.message
    });
  }
});

module.exports = router;