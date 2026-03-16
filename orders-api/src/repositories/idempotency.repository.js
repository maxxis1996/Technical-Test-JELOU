// src/repositories/idempotency.repository.js
const db = require("../db/mysql");

async function findByKey(key) {
  const [rows] = await db.execute(
    `
      SELECT
        id,
        idempotency_key,
        target_type,
        target_id,
        status,
        response_body,
        http_status,
        request_hash,
        created_at,
        expires_at
      FROM idempotency_keys
      WHERE idempotency_key = ?
      LIMIT 1
    `,
    [key]
  );

  return rows[0] || null;
}

async function createProcessingKey(connection, payload) {
  await connection.execute(
    `
      INSERT INTO idempotency_keys (
        idempotency_key,
        target_type,
        target_id,
        status,
        response_body,
        http_status,
        request_hash,
        expires_at
      )
      VALUES (?, ?, ?, 'PROCESSING', NULL, NULL, ?, DATE_ADD(NOW(), INTERVAL 1 DAY))
    `,
    [
      payload.idempotency_key,
      payload.target_type,
      payload.target_id || null,
      payload.request_hash || null
    ]
  );
}

async function markCompleted(connection, payload) {
  await connection.execute(
    `
      UPDATE idempotency_keys
      SET
        status = 'COMPLETED',
        target_id = ?,
        response_body = ?,
        http_status = ?
      WHERE idempotency_key = ?
    `,
    [
      payload.target_id,
      JSON.stringify(payload.response_body),
      payload.http_status,
      payload.idempotency_key
    ]
  );
}

async function markFailed(connection, payload) {
  await connection.execute(
    `
      UPDATE idempotency_keys
      SET
        status = 'FAILED',
        response_body = ?,
        http_status = ?
      WHERE idempotency_key = ?
    `,
    [
      JSON.stringify(payload.response_body),
      payload.http_status,
      payload.idempotency_key
    ]
  );
}

module.exports = {
  findByKey,
  createProcessingKey,
  markCompleted,
  markFailed
};