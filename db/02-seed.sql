-- /db/seed.sql
USE technical_test;

INSERT INTO customers (name, email, phone) VALUES
('ACME Corp', 'ops@acme.com', '0991111111'),
('Banco Demo', 'compras@bancodemo.com', '0982222222'),
('Cliente Prueba', 'cliente@test.com', '0973333333');

INSERT INTO products (sku, name, price_cents, stock) VALUES
('SKU-001', 'Laptop Lenovo', 250000, 10),
('SKU-002', 'Monitor 24 Pulgadas', 129900, 20),
('SKU-003', 'Teclado Mecánico', 45900, 30),
('SKU-004', 'Mouse Inalámbrico', 25900, 40);

INSERT INTO orders (customer_id, status, total_cents, confirmed_at) VALUES
(1, 'CONFIRMED', 389700, NOW()),
(2, 'CREATED', 175800, NULL);

INSERT INTO order_items (order_id, product_id, qty, unit_price_cents, subtotal_cents) VALUES
(1, 2, 3, 129900, 389700),
(2, 3, 2, 45900, 91800),
(2, 4, 2, 25900, 51800);

INSERT INTO idempotency_keys (
    idempotency_key,
    target_type,
    target_id,
    status,
    response_body,
    http_status,
    request_hash,
    expires_at
) VALUES
(
    'abc-123',
    'ORDER_CONFIRM',
    1,
    'COMPLETED',
    JSON_OBJECT(
        'success', true,
        'order_id', 1,
        'status', 'CONFIRMED'
    ),
    200,
    SHA2('abc-123', 256),
    DATE_ADD(NOW(), INTERVAL 1 DAY)
);