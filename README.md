# Microservices Technical Test – Complete Deployment Guide

Author: Max Emiliano Novillo Criollo

This repository implements a microservices architecture composed of:

- Customers API
- Orders API
- Lambda Orchestrator
- MySQL Database

The system supports both **local development (Docker + Node.js)** and **AWS deployment (Lambda + API Gateway + RDS)**.

---

## Architecture Overview

Client  
↓  
Customers API (JWT Authentication)  
↓  
Orders API (JWT Authentication + MySQL Transactions)  
↓  
Lambda Orchestrator  
↓  
Internal APIs using `SERVICE_TOKEN`

Security layers:

- JWT Authentication for client access
- Service Token for internal microservice communication

---

## Technology Stack

### Backend
- Node.js 22
- Express

### Database
- MySQL 8

### Infrastructure
- Docker
- AWS Lambda
- AWS API Gateway
- AWS RDS

### Libraries
- Axios
- JSON Web Token
- mysql2

### DevOps
- Serverless Framework
- NVM (Node Version Manager)

---

## Project Structure

```text
project-root
│
├── customers-api
│   ├── src
│   ├── controllers
│   ├── routes
│   ├── db
│   ├── .env.example
│   └── package.json
│
├── orders-api
│   ├── src
│   ├── controllers
│   ├── routes
│   ├── db
│   ├── .env.example
│   └── package.json
│
├── lambda-orchestrator
│   ├── src
│   │   └── handler.js
│   ├── .env.example
│   ├── serverless.yml
│   └── package.json
│
├── db
│   ├── schema.sql
│   └── seed.sql
│
├── docker-compose.yml
└── README.md
```

---

## Environment Variables

Each project contains its own **`.env.example`** file with the required environment variables.

Before running locally, create a `.env` file in each project based on its `.env.example`.

### Customers API

File: `customers-api/.env.example`

```env
PORT=3001
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=root
DB_NAME=technical_test

JWT_SECRET=supersecretkey
JWT_EXPIRES_IN=1h

SERVICE_TOKEN=my-service-token

AUTH_USERNAME=admin
AUTH_PASSWORD=admin123
```

### Orders API

File: `orders-api/.env.example`

```env
PORT=3002
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=root
DB_NAME=technical_test

CUSTOMERS_API_BASE_URL=http://localhost:3001

JWT_SECRET=supersecretkey
JWT_EXPIRES_IN=1h

SERVICE_TOKEN=my-service-token

AUTH_USERNAME=admin
AUTH_PASSWORD=admin123
```

### Lambda Orchestrator

File: `lambda-orchestrator/.env.example`

```env
CUSTOMERS_API_BASE=http://localhost:3001
ORDERS_API_BASE=http://localhost:3002
SERVICE_TOKEN=my-service-token
```

---

## Public AWS URLs

Current deployed URLs:

- `CUSTOMERS_API_BASE=https://vjtq3jk7dc.execute-api.us-east-1.amazonaws.com`
- `ORDERS_API_BASE=https://alzcjybcnh.execute-api.us-east-1.amazonaws.com`
- `ORCHESTRATOR=https://6ed0in00o8.execute-api.us-east-1.amazonaws.com/prod/orchestrator/create-and-confirm-order`

These values should be configured in the orchestrator environment when running in AWS.

---

## Node Installation

Use Node Version Manager:

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
source ~/.zshrc
nvm install 22
nvm use 22
node -v
```

---

## Local Development

### 1. Install dependencies

```bash
cd customers-api && npm install
cd ../orders-api && npm install
cd ../lambda-orchestrator && npm install
```

### 2. Start database with Docker

```bash
docker compose up -d
docker ps
```

### 3. Create database structure

```bash
mysql -h localhost -P 3306 -u root -p technical_test < db/schema.sql
mysql -h localhost -P 3306 -u root -p technical_test < db/seed.sql
```

### 4. Create `.env` files from `.env.example`

```bash
cp customers-api/.env.example customers-api/.env
cp orders-api/.env.example orders-api/.env
cp lambda-orchestrator/.env.example lambda-orchestrator/.env
```

### 5. Run services locally

#### Customers API

```bash
cd customers-api
npm run dev
```

URL: `http://localhost:3001`

#### Orders API

```bash
cd orders-api
npm run dev
```

URL: `http://localhost:3002`

#### Lambda Orchestrator

```bash
cd lambda-orchestrator
npm run dev
```

URL: `http://localhost:3000/dev/orchestrator/create-and-confirm-order`

---

## Authentication Flow

### Login

```bash
curl -X POST http://localhost:3001/auth/login \
-H "Content-Type: application/json" \
-d '{"username":"admin","password":"admin123"}'
```

Response returns a JWT token.

Use token:

```text
Authorization: Bearer <JWT_TOKEN>
```

---

## API Test Examples

### Create Customer

```bash
curl -X POST http://localhost:3001/customers \
-H "Authorization: Bearer JWT_TOKEN" \
-H "Content-Type: application/json" \
-d '{"name":"ACME Corp","email":"ops@acme.com","phone":"0991111111"}'
```

### Create Product

```bash
curl -X POST http://localhost:3002/products \
-H "Authorization: Bearer JWT_TOKEN" \
-H "Content-Type: application/json" \
-d '{"sku":"SKU-100","name":"Gaming Monitor","price_cents":129900,"stock":15}'
```

### Create Order

```bash
curl -X POST http://localhost:3002/orders \
-H "Authorization: Bearer JWT_TOKEN" \
-H "Content-Type: application/json" \
-d '{"customer_id":1,"items":[{"product_id":1,"qty":2}]}'
```

### Confirm Order

```bash
curl -X POST http://localhost:3002/orders/1/confirm \
-H "Authorization: Bearer JWT_TOKEN" \
-H "X-Idempotency-Key: abc123"
```

---

## Orchestrator Test

### Local

```bash
curl -X POST http://localhost:3000/dev/orchestrator/create-and-confirm-order \
-H "Content-Type: application/json" \
-d '{"customer_id":1,"items":[{"product_id":1,"qty":1}],"idempotency_key":"orch123","correlation_id":"req001"}'
```

### AWS

```bash
curl -X POST https://6ed0in00o8.execute-api.us-east-1.amazonaws.com/prod/orchestrator/create-and-confirm-order \
-H "Content-Type: application/json" \
-d '{"customer_id":1,"items":[{"product_id":1,"qty":1}],"idempotency_key":"orch123","correlation_id":"req001"}'
```

---

## AWS Deployment

### Prerequisites

Install AWS CLI:

```bash
brew install awscli
```

Install Serverless:

```bash
npm install -g serverless
```

Configure credentials:

```bash
aws configure
```

Provide:

- Access Key
- Secret Key
- Region

### Deploy microservices

#### Customers API

```bash
cd customers-api
serverless deploy
```

#### Orders API

```bash
cd orders-api
serverless deploy
```

#### Lambda Orchestrator

```bash
cd lambda-orchestrator
serverless deploy
```

---

## AWS Database (RDS)

Create a MySQL instance in RDS.

Suggested configuration:

- DB Name: `technical-test-db`
- Port: `3306`

### Allow Lambda access to database

1. Create a Security Group, for example `sg-lambda-app`
2. Attach Lambda to the same VPC as RDS
3. Use private subnets
4. Edit RDS Security Group
5. Add inbound rule:
   - Type: MySQL
   - Port: 3306
   - Source: `sg-lambda-app`

### Lambda permissions

Attach these policies to the Lambda execution role:

- `AWSLambdaBasicExecutionRole`
- `AWSLambdaVPCAccessExecutionRole`

---

## Debugging

Check logs in **AWS CloudWatch**.

Common issues:

- Timeout of 5000ms exceeded
- Lambda cannot reach RDS
- Security group blocking port 3306
- Wrong DB host
- Lambda not inside VPC

Recommended debug approach:

1. Test `customers-api /health`
2. Test `orders-api /health`
3. Test internal customer endpoint
4. Verify CloudWatch logs
5. Verify VPC and Security Groups

---

## Key Features

- Microservices architecture
- JWT authentication
- Service token internal security
- MySQL transactions
- Order idempotency
- Serverless orchestration
- Docker local environment
- AWS cloud deployment
- CloudWatch debugging
