# Node API Backend Starter

Small dependency-light Node.js backend starter for product and vendor APIs. It is built as a proof packet for buyers who need an Express/TypeScript-style backend plan, SQL schema mapping, product listing endpoints, validation, pagination, and a clean handoff to a frontend or Flutter app.

This starter intentionally uses Node's built-in HTTP server and `node:test` so it can be inspected quickly without dependency installation. The same route shape can be moved into Express, Fastify, Nest, or an existing Node service.

## What It Covers

- Product listing and detail endpoints
- Vendor-scoped product filtering
- Create/update product flow with validation
- Pagination metadata
- Simple in-memory store that mirrors SQL table boundaries
- Tests for list, create, and validation failure paths

## Run

```bash
npm test
npm start
```

Then inspect:

```bash
curl http://127.0.0.1:3000/health
curl "http://127.0.0.1:3000/products?limit=10&vendorId=vendor-demo"
```

Create a product:

```bash
curl -X POST http://127.0.0.1:3000/products \
  -H "content-type: application/json" \
  -d '{
    "id": "sku-003",
    "vendorId": "vendor-demo",
    "title": "Sample Tote Bag",
    "sku": "TOTE-003",
    "price": 12.75,
    "currency": "USD",
    "status": "active",
    "inventory": 5
  }'
```

## Buyer Handoff

For a real project, the next step is to map the buyer's existing SQL schema and produce:

- Route list and request/response examples
- Product, vendor, inventory, and media table mapping
- Validation rules
- Auth and vendor permission boundaries
- Migration plan from current data shape
- Test checklist for frontend or Flutter integration
