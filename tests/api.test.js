import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/server.js";
import { createStore, sampleData } from "../src/store.js";

async function withServer(fn) {
  const server = createApp({ store: createStore(sampleData) });
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("lists products with pagination metadata", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/products?limit=1`);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.total, 2);
    assert.equal(body.limit, 1);
    assert.equal(body.items.length, 1);
  });
});

test("creates a validated product", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/products`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        id: "sku-003",
        vendorId: "vendor-demo",
        title: "Sample Tote Bag",
        sku: "TOTE-003",
        price: 12.75,
        currency: "usd",
        status: "active",
        inventory: 5,
      }),
    });
    assert.equal(response.status, 201);
    const body = await response.json();
    assert.equal(body.currency, "USD");
    assert.equal(body.vendorId, "vendor-demo");
    assert.match(body.createdAt, /^\d{4}-\d{2}-\d{2}T/);
  });
});

test("rejects unknown vendors", async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/products`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        id: "sku-004",
        vendorId: "missing",
        title: "Bad Product",
        sku: "BAD-004",
        price: 1,
      }),
    });
    assert.equal(response.status, 400);
    const body = await response.json();
    assert.deepEqual(body.details, ["vendorId is unknown"]);
  });
});
