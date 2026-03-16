# README - Base de Datos local Docker y producción AWS RDS

## Descripción

Este proyecto incluye dos scripts SQL:

-   **01-schema.sql**: crea la base de datos `technical_test`, elimina
    objetos previos y genera tablas, índices y la vista
    `v_order_details`.
-   **02-seed.sql**: inserta datos iniciales de clientes, productos,
    órdenes, detalles de órdenes e idempotencia.

## Estructura esperada

    /db
      01-schema.sql
      02-seed.sql

## Requisitos

-   Docker
-   Docker Compose (opcional)
-   Cliente MySQL (mysql CLI)
-   Para producción:
    -   Instancia AWS RDS MySQL
    -   Usuario y contraseña
    -   Security Group con acceso habilitado

------------------------------------------------------------------------

# 1. Ejecutar en local con Docker

## Levantar contenedor MySQL

``` bash
docker run --name mysql-technical-test   -e MYSQL_ROOT_PASSWORD=root123   -p 3306:3306   -d mysql:8.0
```

Verificar que el contenedor esté corriendo:

``` bash
docker ps
```

Ver logs hasta que MySQL esté listo:

``` bash
docker logs -f mysql-technical-test
```

------------------------------------------------------------------------

# 2. Ejecutar scripts SQL

## Ejecutar schema

``` bash
docker exec -i mysql-technical-test mysql -uroot -proot123 < 01-schema.sql
```

## Ejecutar seed

``` bash
docker exec -i mysql-technical-test mysql -uroot -proot123 < 02-seed.sql
```

------------------------------------------------------------------------

# 3. Validar datos cargados

Entrar al contenedor:

``` bash
docker exec -it mysql-technical-test mysql -uroot -proot123
```

Dentro de MySQL:

``` sql
USE technical_test;

SHOW TABLES;

SELECT * FROM customers;
SELECT * FROM products;
SELECT * FROM orders;
SELECT * FROM order_items;
SELECT * FROM idempotency_keys;
SELECT * FROM v_order_details;
```

------------------------------------------------------------------------

# 4. Ejecutar usando Docker Compose

Crear archivo **docker-compose.yml**

``` yaml
version: "3.9"

services:
  mysql:
    image: mysql:8.0
    container_name: mysql-technical-test
    environment:
      MYSQL_ROOT_PASSWORD: root123
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql

volumes:
  mysql_data:
```

Levantar servicio:

``` bash
docker compose up -d
```

Ejecutar scripts:

``` bash
docker exec -i mysql-technical-test mysql -uroot -proot123 < 01-schema.sql
docker exec -i mysql-technical-test mysql -uroot -proot123 < 02-seed.sql
```

------------------------------------------------------------------------

# 5. Ejecutar en AWS RDS

Obtener endpoint RDS desde AWS Console.

Ejemplo:

    technical-test-db.xxxxxx.us-east-1.rds.amazonaws.com

Conectarse desde terminal:

``` bash
nslookup technical-test-db.cel6eui44jvx.us-east-1.rds.amazonaws.com
```

``` bash
mysql -h technical-test-db.cel6eui44jvx.us-east-1.rds.amazonaws.com -P 3306 -u admin -p --ssl-mode=REQUIRED
```

Ejecutar schema:

``` bash
mysql -h technical-test-db.cel6eui44jvx.us-east-1.rds.amazonaws.com \
-P 3306 \
-u admin \
-p \
--ssl-mode=REQUIRED \
technical_test < 01-schema.sql

```

Ejecutar seed:

``` bash
mysql -h technical-test-db.cel6eui44jvx.us-east-1.rds.amazonaws.com \
-P 3306 \
-u admin \
-p \
--ssl-mode=REQUIRED \
technical_test < 02-seed.sql

```

------------------------------------------------------------------------

# Notas importantes

-   El script **schema** elimina y recrea la base de datos.
-   Ejecutar **seed** solo después de ejecutar **schema**.
-   En producción se recomienda eliminar la línea:

``` sql
DROP DATABASE IF EXISTS technical_test;
```

para evitar pérdida de datos.

------------------------------------------------------------------------