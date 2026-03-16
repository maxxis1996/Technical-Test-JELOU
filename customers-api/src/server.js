const app = require("./app");
const env = require("./config/env");
const db = require("./db/mysql");

async function start() {
  try {
    const connection = await db.getConnection();
    await connection.ping();
    connection.release();

    console.log("Database connection OK");

    app.listen(env.port, () => {
      console.log(`Customers API running on port ${env.port}`);
    });
  } catch (error) {
    console.error("Database startup connection failed:", {
      message: error.message,
      code: error.code
    });
    process.exit(1);
  }
}

start();